import { Text } from "@react-email/components";
import { EmailLayout, EmailButton, emailTextStyle } from "./layout";
import { APP_URL } from "@/lib/email/resend";

export function AdminNewAthleteEmail({
  athleteName,
  details,
  parentName,
  parentEmail,
  parentCell,
  athleteCell,
  playerId,
}: {
  athleteName: string;
  details: string;
  parentName: string;
  parentEmail: string;
  parentCell: string;
  athleteCell: string;
  playerId: string;
}) {
  return (
    <EmailLayout preview={`${athleteName} was added but hasn't paid yet`} heading="New athlete added">
      <Text style={emailTextStyle}>
        <strong>{athleteName}</strong> ({details}) was just added. <strong>Not paid yet.</strong>
      </Text>
      <Text style={emailTextStyle}>
        Parent account: {parentName}, {parentEmail}
        {parentCell ? `, ${parentCell}` : ""}
        {athleteCell ? `. Athlete cell: ${athleteCell}` : ""}
      </Text>
      <Text style={emailTextStyle}>
        If they pay, you&apos;ll get a separate &quot;Payment received&quot; email.
      </Text>
      <EmailButton href={`${APP_URL}/admin/players/${playerId}/edit`}>View in Admin</EmailButton>
    </EmailLayout>
  );
}
