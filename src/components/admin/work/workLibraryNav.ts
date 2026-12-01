export const WORK_VIEW_ROUTE = "/admin/work/$id" as const;
export const WORK_EDIT_ROUTE = "/admin/work/$id/edit" as const;

export function workEditPath(id: string) {
  return `/admin/work/${id}/edit`;
}

export function workViewPath(id: string) {
  return `/admin/work/${id}`;
}
