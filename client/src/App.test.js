import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, '', '/');
});

test('renders User Login and Admin Login tab options on initial load', () => {
  render(<App />);
  const userTab = screen.getByRole('button', { name: /user login/i });
  const adminTab = screen.getByRole('button', { name: /admin login/i });
  expect(userTab).toBeInTheDocument();
  expect(adminTab).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /enter as user/i })).toBeInTheDocument();
});

test('regular User login: can view gallery but cannot delete or see upload link', async () => {
  render(<App />);

  const input = screen.getByPlaceholderText(/enter your name \/ username/i);
  fireEvent.change(input, { target: { value: 'StudentAlice' } });
  fireEvent.change(screen.getByPlaceholderText(/enter your email/i), {
    target: { value: 'alice@example.com' },
  });
  fireEvent.click(screen.getByRole('button', { name: /enter as user/i }));

  fireEvent.click(await screen.findByRole('button', { name: /open account menu/i }));
  expect(screen.getByText(/user: studentalice/i)).toBeInTheDocument();
  expect(screen.getByText(/alice@example.com/i)).toBeInTheDocument();
  expect(screen.getByText(/apollo 11 moon landing/i)).toBeInTheDocument();

  expect(screen.queryByRole('link', { name: /upload/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument();
});

test('admin login with wrong password displays error banner', async () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: /admin login/i }));

  fireEvent.change(screen.getByPlaceholderText(/admin username/i), { target: { value: 'admin' } });
  fireEvent.change(screen.getByPlaceholderText(/admin password/i), { target: { value: 'wrongpass' } });
  fireEvent.click(screen.getByRole('button', { name: /enter as administrator/i }));

  expect(await screen.findByText(/invalid admin credentials/i)).toBeInTheDocument();
});

test('admin login with valid credentials: lands on Admin Dashboard and sees Add New Artifact link and Delete buttons', async () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: /admin login/i }));
  fireEvent.click(screen.getByRole('button', { name: /auto-fill admin credentials/i }));
  fireEvent.click(screen.getByRole('button', { name: /enter as administrator/i }));

  expect(await screen.findByRole('heading', { name: /admin dashboard/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /manage artifacts/i })).toBeInTheDocument();
  expect(screen.getByText(/locations covered/i)).toBeInTheDocument();
  expect(screen.queryByText(/total favorites/i)).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: /dashboard/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /add new artifact/i })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /^upload$/i })).not.toBeInTheDocument();

  // Clicking History Archive brand link stays on Admin Dashboard rather than User Gallery
  fireEvent.click(screen.getByRole('link', { name: /history archive/i }));
  expect(screen.getByRole('heading', { name: /admin dashboard/i })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /open account menu/i }));
  expect(screen.getByText(/admin: admin/i)).toBeInTheDocument();
  expect(screen.getAllByText(/admin@historyarchive.com/i).length).toBeGreaterThan(0);

  const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
  expect(deleteButtons.length).toBeGreaterThan(0);
});

test('interactive lightbox opens when inspecting an artifact and navigates between items', async () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: /fill demo user/i }));
  fireEvent.click(screen.getByRole('button', { name: /enter as user/i }));

  fireEvent.click(await screen.findByRole('button', { name: /inspect apollo 11 moon landing/i }));

  const dialog = screen.getByRole('dialog');
  expect(dialog).toBeInTheDocument();
  expect(screen.getByText(/1 \/ 19/)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /next artifact/i }));
  expect(screen.getByText(/2 \/ 19/)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /close modal/i }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('theme toggle switches between dark and light mode', () => {
  render(<App />);

  const layout = document.querySelector('.app-layout');
  expect(layout).toHaveClass('theme-dark');

  fireEvent.click(screen.getByRole('button', { name: /switch to light mode/i }));
  expect(layout).toHaveClass('theme-light');
});

test('admin delete supports undo via toast notification', async () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: /admin login/i }));
  fireEvent.click(screen.getByRole('button', { name: /auto-fill admin credentials/i }));
  fireEvent.click(screen.getByRole('button', { name: /enter as administrator/i }));

  const deleteButtons = await screen.findAllByRole('button', { name: /delete/i });
  const initialCount = deleteButtons.length;
  fireEvent.click(deleteButtons[0]);

  expect(screen.getAllByRole('button', { name: /delete/i }).length).toBe(initialCount - 1);

  fireEvent.click(screen.getByRole('button', { name: /undo/i }));
  expect(screen.getAllByRole('button', { name: /delete/i }).length).toBe(initialCount);
});

test('top Favorites stat button filters to favorited artifacts', async () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: /fill demo user/i }));
  fireEvent.click(screen.getByRole('button', { name: /enter as user/i }));

  fireEvent.click(await screen.findByRole('button', { name: /2\s*favorites/i }));
  expect(screen.getAllByRole('article')).toHaveLength(2);

  fireEvent.click(screen.getByRole('button', { name: /19\s*artifacts/i }));
  expect(screen.getAllByRole('article')).toHaveLength(19);
});

test('filters by Islamic History (Rashidun Caliphates), Indian History, and Nature (without War)', async () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: /fill demo user/i }));
  fireEvent.click(screen.getByRole('button', { name: /enter as user/i }));

  await screen.findByRole('heading', { name: /curated historical gallery/i });
  expect(screen.queryByRole('button', { name: /^war\b/i })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /islamic history/i }));
  expect(screen.getAllByRole('article')).toHaveLength(4);
  expect(screen.getByRole('heading', { name: /abu bakr al-siddiq/i })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /indian history/i }));
  expect(screen.getAllByRole('article')).toHaveLength(4);
  expect(screen.getByRole('heading', { name: /mohenjo-daro/i })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /nature/i }));
  expect(screen.getAllByRole('article')).toHaveLength(3);
  expect(screen.getByRole('heading', { name: /yellowstone/i })).toBeInTheDocument();
});

test('user avatar menu toggles and reveals email and logout option', async () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: /fill demo user/i }));
  fireEvent.click(screen.getByRole('button', { name: /enter as user/i }));

  const menuBtn = await screen.findByRole('button', { name: /open account menu/i });
  expect(screen.queryByRole('menuitem', { name: /logout/i })).not.toBeInTheDocument();
  expect(screen.queryByText(/student@historyarchive.com/i)).not.toBeInTheDocument();

  fireEvent.click(menuBtn);
  expect(screen.getByText(/student@historyarchive.com/i)).toBeInTheDocument();
  const logoutItem = screen.getByRole('menuitem', { name: /logout/i });
  expect(logoutItem).toBeInTheDocument();

  fireEvent.click(logoutItem);
  expect(screen.getByRole('button', { name: /enter as user/i })).toBeInTheDocument();
});

test('admin dashboard records logged-in users in Our Users modal and edits artifacts', async () => {
  render(<App />);

  // First log in as a regular user and log out so they are recorded
  fireEvent.change(screen.getByPlaceholderText(/enter your name \/ username/i), {
    target: { value: 'Adil' },
  });
  fireEvent.change(screen.getByPlaceholderText(/enter your email/i), {
    target: { value: 'adil98@gmail.com' },
  });
  fireEvent.click(screen.getByRole('button', { name: /enter as user/i }));
  fireEvent.click(await screen.findByRole('button', { name: /open account menu/i }));
  fireEvent.click(screen.getByRole('menuitem', { name: /logout/i }));

  // Now log in as Admin
  fireEvent.click(screen.getByRole('button', { name: /admin login/i }));
  fireEvent.click(screen.getByRole('button', { name: /auto-fill admin credentials/i }));
  fireEvent.click(screen.getByRole('button', { name: /enter as administrator/i }));

  // Open Our Users modal
  fireEvent.click(await screen.findByRole('button', { name: /our users/i }));
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  expect(screen.getByText(/adil98@gmail.com/i)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /^close$/i }));

  // Open Edit Artifact modal and update title
  const editButtons = screen.getAllByRole('button', { name: /edit/i });
  fireEvent.click(editButtons[0]);
  const titleInput = screen.getByLabelText(/artifact title/i);
  fireEvent.change(titleInput, { target: { value: 'Updated Historical Title' } });
  fireEvent.click(screen.getByRole('button', { name: /save changes/i }));
  expect(screen.getByText('Updated Historical Title')).toBeInTheDocument();
});

test('syncs artifacts and login with Express backend API when server is reachable', async () => {
  window.__ENABLE_TEST_API__ = true;
  const originalFetch = window.fetch;
  window.fetch = jest.fn(async (url) => {
    if (url.endsWith('/artifacts')) {
      return {
        ok: true,
        status: 200,
        headers: { get: () => 'application/json' },
        json: async () => ({
          artifacts: [
            {
              id: 1,
              title: 'Apollo 11 Moon Landing',
              category: 'Science',
              year: 1969,
              yearLabel: 'July 20, 1969',
              location: 'Moon',
              imageUrl: 'https://example.com/apollo.jpg',
              description: 'First crewed lunar landing.',
              isFavorite: false,
            },
          ],
        }),
      };
    }
    if (url.endsWith('/auth/login')) {
      return {
        ok: true,
        status: 200,
        headers: { get: () => 'application/json' },
        json: async () => ({
          token: 'mock-jwt-token',
          user: {
            id: 'user_101',
            username: 'ApiUser',
            email: 'apiuser@example.com',
            role: 'user',
          },
        }),
      };
    }
    return {
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => ({}),
    };
  });

  try {
    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(/enter your name \/ username/i), {
      target: { value: 'ApiUser' },
    });
    fireEvent.change(screen.getByPlaceholderText(/enter your email/i), {
      target: { value: 'apiuser@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /enter as user/i }));

    expect(await screen.findByRole('heading', { name: /curated historical gallery/i })).toBeInTheDocument();
    expect(window.fetch).toHaveBeenCalledWith(
      '/api/auth/login',
      expect.objectContaining({ method: 'POST' })
    );
  } finally {
    delete window.__ENABLE_TEST_API__;
    window.fetch = originalFetch;
  }
});
