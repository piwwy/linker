import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const RESEND_API_KEY = "re_2JotpXU6_GQKH6LKd6UX6MD5J5pYRpZ9e";

serve(async (req) => {
  try {
    const { record, old_record } = await req.json();

    // TRIGGER CONDITION: Isesend lang kung naging 'verified' ang status
    if (record.status !== 'verified' || old_record.status === 'verified') {
      return new Response("Condition not met", { status: 200 });
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "LCP Alumni <onboarding@resend.dev>", // I-verify ang domain sa Resend
        to: [record.guest_email],
        subject: `Verified: Your Donation Receipt (${record.reference_number})`,
        // Sa loob ng iyong resend.emails.send({...}) logic:
html: `
  <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 24px; overflow: hidden;">
    <div style="background-color: #059669; padding: 40px 20px; text-align: center; color: white;">
      <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.025em;">Donation Verified!</h1>
      <p style="margin-top: 8px; opacity: 0.9;">Official Receipt from LCP Alumni Association</p>
    </div>
    
    <div style="padding: 40px; background-color: white;">
      <p style="font-size: 16px; color: #1e293b; line-height: 1.5;">Hi <b>${record.guest_name}</b>,</p>
      <p style="font-size: 14px; color: #64748b; line-height: 1.6;">Good news! Your contribution to the <b>${record.campaign_title}</b> has been officially verified by our administrative team. Thank you for your continued support to Linker College.</p>
      
      <div style="margin-top: 32px; padding: 24px; background-color: #f8fafc; border-radius: 16px; border: 1px dashed #cbd5e1;">
        <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
          <tr>
            <td style="padding-bottom: 12px; color: #64748b;">Reference Number:</td>
            <td style="padding-bottom: 12px; text-align: right; font-family: monospace; font-weight: bold; color: #1e293b;">${record.reference_number}</td>
          </tr>
          <tr>
            <td style="padding-bottom: 12px; color: #64748b;">Amount Verified:</td>
            <td style="padding-bottom: 12px; text-align: right; font-weight: 900; color: #059669; font-size: 18px;">₱${record.amount.toLocaleString()}</td>
          </tr>
          <tr>
            <td style="color: #64748b;">Date Verified:</td>
            <td style="text-align: right; color: #1e293b;">${new Date().toLocaleDateString()}</td>
          </tr>
        </table>
      </div>
      
      <p style="margin-top: 32px; font-size: 12px; color: #94a3b8; text-align: center; font-style: italic;">
        Your record has been updated in your Alumni Giving Hub. You can view your full contribution history anytime by logging into the portal.
      </p>
    </div>
    
    <div style="background-color: #f1f5f9; padding: 20px; text-align: center; font-size: 11px; color: #64748b;">
      © 2026 Linker College of the Philippines Alumni Association. All rights reserved.
    </div>
  </div>
`
        ,
      }),
    });

    const result = await response.json();
    return new Response(JSON.stringify(result), { status: 200 });
  } catch (error: any) {
    return new Response(error.message, { status: 500 });
  }
});