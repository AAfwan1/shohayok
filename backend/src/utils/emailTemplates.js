
export function verificationEmailTemplate(code) {
  return {
    subject: "Verify your Shohayok account",
    textContent: `Your Shohayok verification code is ${code}. It expires in 10 minutes.`,
    htmlContent: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:30px;color:#153b29;">
        <h2>Welcome to Shohayok!</h2>
        <p>Use the verification code below to verify your email address.</p>
        <div style="background:#f0f7f2;padding:20px;text-align:center;border-radius:10px;">
          <h1 style="letter-spacing:8px;color:#176b45;">${code}</h1>
        </div>
        <p>This code expires in 10 minutes.</p>
        <p>If you didn't create a Shohayok account, you can ignore this email.</p>
      </div>
    `,
  };
}
