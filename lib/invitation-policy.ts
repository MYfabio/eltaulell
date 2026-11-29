/**
 * Qui pot rebre l'enllaç d'activació d'una altra persona.
 *
 * L'enllaç permet crear la contrasenya del compte, i el compte és el mateix a tots
 * els centres. Per això coordinació només el veu quan el compte és nou i seu: sense
 * contrasenya, sense pertinença a cap altre centre i sense ser administració de
 * plataforma. La resta de casos l'invitació va només al correu de la persona.
 */
export function canShareActivationLink(account: {
  hasPassword: boolean;
  otherSchools: number;
  isPlatformAdmin: boolean;
}) {
  return !account.hasPassword && account.otherSchools === 0 && !account.isPlatformAdmin;
}

/**
 * Un accés pendent s'activa sol en iniciar sessió només si la invitació és vigent i
 * posterior a la contrasenya: així, qui va crear la contrasenya amb un enllaç antic
 * no hereta els accessos que ja esperaven.
 */
export function activatesAtLogin(
  invitation: { acceptedAt: Date | null; expiresAt: Date; createdAt: Date },
  passwordSetAt: Date,
  now = new Date(),
) {
  return !invitation.acceptedAt
    && invitation.expiresAt.getTime() > now.getTime()
    && invitation.createdAt.getTime() >= passwordSetAt.getTime();
}

export const EXISTING_ACCOUNT_NOTICE =
  "Aquesta persona ja té un compte a El Taulell, i per seguretat no es mostra cap enllaç. "
  + "El nou accés s'activarà quan entri amb la seva contrasenya (potser li caldrà indicar el codi del centre). "
  + "Si no la recorda, pot fer servir «He oblidat la contrasenya» i després caldrà tornar a generar l'accés.";

export const PENDING_ELSEWHERE_NOTICE =
  "Aquest correu ja consta en un altre centre, i per seguretat no es mostra cap enllaç. "
  + "La invitació s'envia només al correu de la persona. Quan hagi activat el compte, torneu a generar l'accés.";
