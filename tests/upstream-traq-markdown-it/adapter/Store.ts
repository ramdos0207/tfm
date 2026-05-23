export interface Store {
  getChannel?: (id: string) => unknown;
  getMe?: () => unknown;
  getUser?: (id: string) => unknown;
  getUserGroup?: (id: string) => unknown;
  getUserByName?: (name: string) => unknown;
  getStampByName?: (name: string) => unknown;
  generateChannelHref?: (id: string) => string;
  generateStampHref?: (fileId: string) => string;
  generateUserGroupHref?: (id: string) => string;
  generateUserHref?: (id: string) => string;
}
