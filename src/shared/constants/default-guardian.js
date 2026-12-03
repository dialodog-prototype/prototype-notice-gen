export const DEFAULT_BUSINESS = {
  id: "default-business-1",
  name: "T홍준 유치원",
};

export const DEFAULT_PET = {
  id: "pet-bori",
  name: "보리",
};

export const DEFAULT_GUARDIAN = {
  id: "guardian-kang-somin",
  name: "강소민",
  pets: [DEFAULT_PET],
  memberships: [
    {
      id: "default-member-1",
      guardianId: "guardian-kang-somin",
      businessId: DEFAULT_BUSINESS.id,
      businessName: DEFAULT_BUSINESS.name,
      connectedOn: "2026-12-03",
      petIds: [DEFAULT_PET.id],
    },
  ],
};

export const DEFAULT_ACTIVE_MEMBERSHIP_ID = "default-member-1";

export function getMembership(guardian, membershipId) {
  return guardian.memberships.find((membership) => membership.id === membershipId) || null;
}
