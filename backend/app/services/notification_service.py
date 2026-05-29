from app.core.aws import get_aws_client
from app.core.config import settings


class NotificationService:
    def __init__(self):
        self.ses = get_aws_client("ses")
        self.sender = settings.SES_SENDER_EMAIL

    async def send_welcome_email(self, recipient: str, full_name: str) -> None:
        subject = "Welcome to MyCareerPilot AI — Let's Land Your Next Role 🚀"
        body = f"""<html><body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #1f2937;">
<div style="text-align: center; margin-bottom: 32px;">
  <h1 style="color: #4f46e5; font-size: 28px; margin: 0;">MyCareerPilot AI</h1>
</div>
<h2 style="font-size: 22px; margin-bottom: 8px;">Welcome aboard, {full_name}! 👋</h2>
<p style="color: #4b5563; line-height: 1.7; font-size: 16px;">You've just taken the first step toward automating your job search. Here's what MyCareerPilot AI will do for you:</p>
<div style="background: #f5f3ff; border-radius: 12px; padding: 24px; margin: 24px 0;">
  <p style="margin: 8px 0; font-size: 15px;">✅ <strong>Discover jobs</strong> that match your skills every night</p>
  <p style="margin: 8px 0; font-size: 15px;">✅ <strong>Optimize your resume</strong> for each role (ATS-friendly)</p>
  <p style="margin: 8px 0; font-size: 15px;">✅ <strong>Generate cover letters</strong> tailored to each company</p>
  <p style="margin: 8px 0; font-size: 15px;">✅ <strong>Salary insights</strong> so you never undersell yourself</p>
  <p style="margin: 8px 0; font-size: 15px;">✅ <strong>Email alerts</strong> for your top matches</p>
</div>
<h3 style="font-size: 18px; margin-bottom: 12px;">Get started in 3 steps:</h3>
<ol style="color: #4b5563; line-height: 2; font-size: 15px; padding-left: 20px;">
  <li>Complete your profile preferences</li>
  <li>Upload your master resume</li>
  <li>Set your job search criteria — and let AI do the rest</li>
</ol>
<div style="text-align: center; margin: 32px 0;">
  <a href="https://mycareerpilot.ai/onboarding" style="background: #4f46e5; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;">Complete Your Profile →</a>
</div>
<p style="color: #6b7280; font-size: 14px; margin-top: 32px; border-top: 1px solid #e5e7eb; padding-top: 20px;">Questions? Just reply to this email. We're here to help you land your next role faster.</p>
<p style="color: #6b7280; font-size: 14px;">— The MyCareerPilot AI Team</p>
</body></html>"""
        self.ses.send_email(
            Source=self.sender,
            Destination={"ToAddresses": [recipient]},
            Message={"Subject": {"Data": subject}, "Body": {"Html": {"Data": body}}},
        )

    async def send_high_match_alert(self, recipient: str, jobs: list[dict]) -> None:
        subject = f"MyCareerPilot AI - {len(jobs)} High-Match Jobs Found"
        body = self._build_email_body(jobs)
        self.ses.send_email(
            Source=self.sender,
            Destination={"ToAddresses": [recipient]},
            Message={"Subject": {"Data": subject}, "Body": {"Html": {"Data": body}}},
        )

    def _build_email_body(self, jobs: list[dict]) -> str:
        rows = "".join(
            f"<tr><td>{j['title']}</td><td>{j['company']}</td><td>{j['score']}</td><td><a href='{j['url']}'>View</a></td></tr>"
            for j in jobs
        )
        return f"<html><body><h2>Your Top Job Matches</h2><table><tr><th>Title</th><th>Company</th><th>Score</th><th>Link</th></tr>{rows}</table></body></html>"
