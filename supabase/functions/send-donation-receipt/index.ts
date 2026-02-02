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
        html: `
          <div style="font-family: sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e5e7eb; border-radius: 1rem;">
            <h2 style="color: #059669;">Verification Successful!</h2>
            <p>Hi <b>${record.guest_name}</b>,</p>
            <p>Your contribution to Linker College has been successfully verified by our finance team.</p>
            <div style="background: #f9fafb; padding: 15px; border-radius: 0.5rem; margin: 20px 0;">
               <p style="margin: 5px 0;"><b>Amount:</b> ₱${record.amount.toLocaleString()}</p>
               <p style="margin: 5px 0;"><b>Reference No:</b> ${record.reference_number}</p>
               <p style="margin: 5px 0;"><b>Date:</b> ${new Date().toLocaleDateString()}</p>
            </div>
            <p style="font-size: 0.875rem; color: #6b7280;">This serves as your official digital receipt. Thank you for your generosity!</p>
          </div>
        `,
      }),
    });

    const result = await response.json();
    return new Response(JSON.stringify(result), { status: 200 });
  } catch (error: any) {
    return new Response(error.message, { status: 500 });
  }
});