import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { resend, FROM_EMAIL, APP_URL } from "@/lib/resend";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const userId = (session.user as any).id;

  const invoice = await prisma.invoice.findFirst({
    where: { id: params.id, userId },
    include: { client: true, user: true },
  });

  if (!invoice) return NextResponse.json({ error: "Facture introuvable" }, { status: 404 });
  if (!invoice.client.email) return NextResponse.json({ error: "Client sans email" }, { status: 400 });

  const emailHtml = `
    <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; background: #fff; border-radius: 16px; border: 1px solid #E5E7EB; overflow: hidden;">
      <div style="background: #6366F1; padding: 32px; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 24px;">FacturePro</h1>
      </div>
      <div style="padding: 40px 32px;">
        <p style="color: #111827; font-size: 16px;">Bonjour ${invoice.client.name},</p>
        <p style="color: #6B7280;">Veuillez trouver ci-joint votre facture <strong style="color: #111827;">${invoice.number}</strong> d'un montant de <strong style="color: #6366F1;">${new Intl.NumberFormat("fr-FR", { style: "currency", currency: invoice.currency }).format(invoice.total)}</strong>.</p>
        <p style="color: #6B7280;">Date d'échéance : <strong style="color: #111827;">${new Intl.DateTimeFormat("fr-FR").format(new Date(invoice.dueDate))}</strong></p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${APP_URL}/dashboard/invoices/${invoice.id}" style="background: #6366F1; color: white; padding: 14px 28px; border-radius: 12px; text-decoration: none; font-weight: 600; display: inline-block;">
            Voir la facture
          </a>
        </div>
        <p style="color: #6B7280; font-size: 14px; border-top: 1px solid #E5E7EB; padding-top: 24px; margin-top: 24px;">
          Cordialement,<br/><strong>${invoice.user.name}</strong>
        </p>
      </div>
    </div>
  `;

  await resend.emails.send({
    from: FROM_EMAIL,
    to: invoice.client.email,
    subject: `Facture ${invoice.number} - ${new Intl.NumberFormat("fr-FR", { style: "currency", currency: invoice.currency }).format(invoice.total)}`,
    html: emailHtml,
  });

  await prisma.invoice.update({
    where: { id: params.id },
    data: { status: "SENT", sentAt: new Date() },
  });

  return NextResponse.json({ success: true });
}
