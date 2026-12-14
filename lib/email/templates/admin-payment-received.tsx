import { Text } from "@react-email/components";
import { EmailLayout, EmailButton, emailTextStyle } from "./layout";
import { APP_URL } from "@/lib/email/resend";

export function AdminPaymentReceivedEmail({
  amount,
  payerName,
  payerEmail,
  description,
  adminPath,
}: {
  amount: string;
  payerName: string;
  payerEmail: string;
  description: string;
  adminPath: string;
}) {
  return (
    <EmailLayout preview={`${amount} received from ${payerName}`} heading="Payment received">
      <Text style={emailTextStyle}>
        <strong>{amount}</strong> from <strong>{payerName}</strong>
        {payerEmail ? ` (${payerEmail})` : ""}.
      </Text>
      <Text style={emailTextStyle}>{description}</Text>
      <EmailButton href={`${APP_URL}${adminPath}`}>View in Admin</EmailButton>
    </EmailLayout>
  );
}
