export interface Usuario {
  username: string;
  password: string;
}

const loggedInKey = 'isLoggedIn';

export function isLoggedIn(): boolean {
  return localStorage.getItem(loggedInKey) === 'true';
}

export function login(username: string, password: string) {
  // registro simple en localStorage
  localStorage.setItem(loggedInKey, 'true');
}

export function logout() {
  localStorage.removeItem(loggedInKey);
}

export function renderAuthArea() {
  const authArea = document.getElementById('auth-area');
  if (!authArea) return;

  if (isLoggedIn()) {
    authArea.innerHTML = `<button id="logoutBtn">Cerrar sesión</button>`;
    const btn = document.getElementById('logoutBtn')!;
    btn.addEventListener('click', () => {
      logout();
      renderAuthArea();
    });
  } else {
    authArea.innerHTML = `
      <input type="text" id="username" placeholder="Usuario">
      <input type="password" id="password" placeholder="Contraseña">
      <button id="loginBtn">Iniciar sesión</button>
    `;
    const btn = document.getElementById('loginBtn')!;
    btn.addEventListener('click', () => {
      const user = (document.getElementById('username') as HTMLInputElement).value;
      const pass = (document.getElementById('password') as HTMLInputElement).value;
      login(user, pass);
      renderAuthArea();
    });
  }
}
