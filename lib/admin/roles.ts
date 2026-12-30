import type { TeamRole } from "@/lib/types";

/** Premier super admin : les autres ne peuvent ni le rétrograder ni le supprimer. */
export const PRIMARY_ADMIN_EMAIL = "ocemakikadidi@gmail.com";

export const ROLE_LABELS: Record<TeamRole, string> = {
  SUPER_ADMIN: "Super admin", MANAGER: "Manager", KITCHEN: "Cuisine", COURIER: "Livreur",
};

export const canSeeRecipes = (role: TeamRole) => role !== "COURIER";

export const canManage = (role: TeamRole) => role === "SUPER_ADMIN" || role === "MANAGER";
