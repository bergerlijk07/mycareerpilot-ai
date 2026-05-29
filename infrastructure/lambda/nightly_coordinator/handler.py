"""Lambda coordinator — fans out nightly job processing to multiple ECS tasks.

Triggered by EventBridge on a cron schedule. Queries the active user count from
RDS, splits into batches, and launches one ECS RunTask per batch.
"""

import json
import math
import os

import boto3
import psycopg2

BATCH_SIZE = int(os.environ.get("BATCH_SIZE", "100"))
CLUSTER_ARN = os.environ["CLUSTER_ARN"]
TASK_DEFINITION = os.environ["TASK_DEFINITION"]
SUBNETS = os.environ["SUBNETS"].split(",")
SECURITY_GROUP = os.environ["SECURITY_GROUP"]
DATABASE_URL = os.environ["DATABASE_URL"]  # postgresql://user:pass@host:5432/db

ecs = boto3.client("ecs")


def get_active_user_count() -> int:
    conn = psycopg2.connect(DATABASE_URL)
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT COUNT(*) FROM users WHERE is_active = true")
            return cur.fetchone()[0]
    finally:
        conn.close()


def handler(event, context):
    user_count = get_active_user_count()
    task_count = max(1, math.ceil(user_count / BATCH_SIZE))

    print(f"Active users: {user_count}, launching {task_count} ECS tasks (batch_size={BATCH_SIZE})")

    launched = 0
    for i in range(task_count):
        offset = i * BATCH_SIZE
        response = ecs.run_task(
            cluster=CLUSTER_ARN,
            taskDefinition=TASK_DEFINITION,
            launchType="FARGATE",
            count=1,
            networkConfiguration={
                "awsvpcConfiguration": {
                    "subnets": SUBNETS,
                    "securityGroups": [SECURITY_GROUP],
                    "assignPublicIp": "DISABLED",
                }
            },
            overrides={
                "containerOverrides": [
                    {
                        "name": "worker",
                        "environment": [
                            {"name": "BATCH_OFFSET", "value": str(offset)},
                            {"name": "BATCH_SIZE", "value": str(BATCH_SIZE)},
                        ],
                    }
                ]
            },
        )
        failures = response.get("failures", [])
        if failures:
            print(f"Failed to launch task for offset={offset}: {json.dumps(failures)}")
        else:
            launched += 1

    return {"statusCode": 200, "body": json.dumps({"users": user_count, "tasks_launched": launched})}
