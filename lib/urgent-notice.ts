import "server-only";

import { db } from "@/lib/db";
import { sendSystemNoticeEmail } from "@/lib/email";

type StaffRow = {
  userId: string;
  role: string;
  user: { email: string };
  groupMemberships: Array<{ group: { id: string; name: string } }>;
};

/**
 * Avisa les persones adultes que ja acompanyen l'alumne (tutoria del grup i
 * coordinació del centre) que el filtre ha detectat una possible urgència.
 * No inclou mai el text que ha escrit.
 */
export async function notifyUrgentSignal(input: {
  schoolId: string;
  groupId: string;
  studentName: string;
}) {
  const staff = await db.schoolMembership.findMany({
    where: { schoolId: input.schoolId, status: "ACTIVE" },
    include: { user: true, groupMemberships: { include: { group: true } } },
  }) as StaffRow[];
  const recipients = staff.filter((member) =>
    member.role === "COORDINATOR"
    || (member.role === "TUTOR" && member.groupMemberships.some(({ group }) => group.id === input.groupId)),
  );
  const groupName = staff
    .flatMap((member) => member.groupMemberships)
    .find(({ group }) => group.id === input.groupId)?.group.name || "sense nom";

  for (const member of recipients) {
    await sendSystemNoticeEmail({
      to: member.user.email,
      userId: member.userId,
      title: "Avís urgent del Tutor IA",
      message: `El Tutor IA ha detectat un missatge que pot indicar una situació urgent: ${input.studentName} (grup ${groupName}). Parleu-hi avui i seguiu el protocol del centre. Si hi ha perill immediat, truqueu al 112. El text del missatge no s'envia.`,
    });
  }
  return recipients.length;
}
