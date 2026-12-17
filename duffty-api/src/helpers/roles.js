// One place for roles (blueprint 9.5)
export const ROLES = {
  SUPERADMIN: 'superadmin', // everything, including staff accounts
  ADMIN: 'admin',           // everything except superadmin management
  MANAGER: 'manager',       // products, orders, customers, reviews, coupons
  EDITOR: 'editor',         // content: products texts, pages, homepage
};
export const ALL_ROLES = Object.values(ROLES);
export const CAN_MANAGE_SHOP = [ROLES.ADMIN, ROLES.MANAGER];
export const CAN_EDIT_CONTENT = [ROLES.ADMIN, ROLES.MANAGER, ROLES.EDITOR];
