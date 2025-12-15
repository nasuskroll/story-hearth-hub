import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface InviteEmailRequest {
  email: string;
  name: string;
  inviteCode: string;
  invitedByName: string;
  signupUrl: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, name, inviteCode, invitedByName, signupUrl }: InviteEmailRequest = await req.json();

    console.log(`Sending invite email to ${email} for ${name}`);

    const emailResponse = await resend.emails.send({
      from: "Our Ordinary Family <onboarding@resend.dev>",
      to: [email],
      subject: `${invitedByName} invited you to join Our Ordinary Family!`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Georgia, 'Times New Roman', serif; background-color: #faf8f5; margin: 0; padding: 40px 20px;">
          <div style="max-width: 500px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; padding: 40px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
            
            <h1 style="color: #8b4513; font-size: 28px; font-weight: normal; margin: 0 0 24px 0; text-align: center;">
              Welcome to the Family, ${name}! 🏠
            </h1>
            
            <p style="color: #5a4a3a; font-size: 16px; line-height: 1.7; margin: 0 0 20px 0;">
              ${invitedByName} has invited you to join <strong>Our Ordinary Family</strong> — a private space where our family shares stories, memories, and moments that matter.
            </p>
            
            <p style="color: #5a4a3a; font-size: 16px; line-height: 1.7; margin: 0 0 24px 0;">
              This isn't about perfect stories or polished timelines. It's about the real stuff — the funny moments, the hard years, and everything in between.
            </p>
            
            <div style="background-color: #f5f0e8; border-radius: 8px; padding: 24px; margin: 24px 0; text-align: center;">
              <p style="color: #8b7355; font-size: 14px; margin: 0 0 12px 0; text-transform: uppercase; letter-spacing: 1px;">
                Your Invite Code
              </p>
              <p style="color: #8b4513; font-size: 24px; font-family: monospace; font-weight: bold; margin: 0; letter-spacing: 2px; word-break: break-all;">
                ${inviteCode}
              </p>
            </div>
            
            <p style="color: #5a4a3a; font-size: 14px; line-height: 1.6; margin: 0 0 24px 0; text-align: center;">
              Sign up using <strong>${email}</strong> and enter your invite code.
            </p>
            
            <div style="text-align: center; margin: 32px 0;">
              <a href="${signupUrl}" style="display: inline-block; background-color: #8b4513; color: #ffffff; text-decoration: none; padding: 16px 32px; border-radius: 8px; font-size: 16px; font-weight: 500;">
                Join the Family
              </a>
            </div>
            
            <hr style="border: none; border-top: 1px solid #e8e0d5; margin: 32px 0;">
            
            <p style="color: #8b7355; font-size: 14px; line-height: 1.6; margin: 0; text-align: center;">
              We can't wait to hear your stories. 💛
            </p>
            
          </div>
        </body>
        </html>
      `,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending invite email:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
