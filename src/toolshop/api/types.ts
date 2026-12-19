export type Product = { id: string; name: string; price: number };
export type ProductPage = { current_page: number; data: Product[] };
export type LoginResponse = { access_token: string };
export type User = { email: string };
export type MessageErrorResponse = { message: string }; // 401 /users/me, 404 /products/{id}
export type LoginErrorResponse = { error: string }; // 401 /users/login
