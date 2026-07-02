/**
 * 라우트 경로를 한 곳에서 관리합니다.
 * 하드코딩된 문자열 경로가 여러 파일에 흩어지는 것을 방지합니다.
 */
export const ROUTES = {
  home: "/",
  login: "/login",
  signup: "/signup",
  dashboard: "/dashboard",
  subjects: "/subjects",
  todos: "/todos",
  calendar: "/calendar",
  exams: "/exams",
  notes: "/notes",
  note: (id: string) => `/notes/${id}`,
  files: "/files",
  profile: "/profile",
  admin: {
    root: "/admin",
    login: "/admin/login",
    broadcasts: "/admin/system/broadcasts",
    security: "/admin/security",
    settings: "/admin/settings",
  },
} as const;
