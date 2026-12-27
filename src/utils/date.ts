/** One way of writing a date and time across the site, in the visitor's locale. */
export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
