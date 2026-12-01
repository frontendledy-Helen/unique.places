


export type User = {
  id: number;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

//тип успешной авторизации
export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  user: User;
}

//тип для сохранения авторизованного пользователя, что получили с бэкенд
export type RefreshTokenResponse = {
  accessToken: string;
}

//тип для формы авторизации
export type LoginFormModel = {
  email: string;
  password: string;
};
