import { Resend } from "resend";
import { NextResponse } from "next/server";

/** Visitors' words go into an HTML email, so they must not be able to add HTML of their own. */
const plain = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export async function POST(req: Request) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    try {
        const { name, email, subject, message } = await req.json();

        if (!name || !email || !message) {
            return NextResponse.json(
                { error: "Name, email and message are required." },
                { status: 400 }
            );
        }

        const { error } = await resend.emails.send({
            from: "Contact Form <onboarding@resend.dev>",   // replace with your verified domain later
            to: ["lsuryatej@gmail.com"],
            replyTo: email,
            subject: subject ? `[Portfolio] ${subject}` : `[Portfolio] New message from ${name}`,
            html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #06302f;">New message from your portfolio</h2>
          <table style="width:100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #6b7280; width: 80px;"><strong>Name</strong></td>
              <td style="padding: 8px 0;">${plain(name)}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b7280;"><strong>Email</strong></td>
              <td style="padding: 8px 0;"><a href="mailto:${plain(email)}">${plain(email)}</a></td>
            </tr>
            ${subject ? `
            <tr>
              <td style="padding: 8px 0; color: #6b7280;"><strong>Subject</strong></td>
              <td style="padding: 8px 0;">${plain(subject)}</td>
            </tr>` : ""}
          </table>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
          <p style="color: #374151; white-space: pre-wrap; line-height: 1.6;">${plain(message)}</p>
        </div>
      `,
        });

        if (error) {
            console.error("Resend error:", error);
            return NextResponse.json({ error: "Failed to send email." }, { status: 500 });
        }

        return NextResponse.json({ success: true });
    } catch (err) {
        console.error("Unexpected error:", err);
        return NextResponse.json({ error: "Server error." }, { status: 500 });
    }
}
