const request = require('supertest');
const app = require('../app');
const { Artifact } = require('../models/Artifact');
const { User } = require('../models/User');

jest.mock('../models/Artifact', () => {
  const actual = jest.requireActual('../models/Artifact');
  return {
    CATEGORIES: actual.CATEGORIES,
    Artifact: {
      find: jest.fn(),
      create: jest.fn(),
      findOne: jest.fn(),
      findOneAndUpdate: jest.fn(),
      findOneAndDelete: jest.fn(),
      countDocuments: jest.fn(),
    },
  };
});
jest.mock('../models/User');

describe('History Archive API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('GET /api/health returns service status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('POST /api/auth/login rejects invalid admin credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      role: 'admin',
      username: 'admin',
      password: 'wrongpassword',
    });
    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/invalid admin credentials/i);
  });

  test('POST /api/auth/login authenticates admin and returns JWT token', async () => {
    const res = await request(app).post('/api/auth/login').send({
      role: 'admin',
      username: 'admin',
      password: 'admin123',
    });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('admin');
    expect(res.body.token).toBeTruthy();
  });

  test('POST /api/auth/login registers/updates user and GET /api/auth/users lists users for admin', async () => {
    const mockUserDoc = {
      id: 'user_101',
      userId: 'user_101',
      username: 'Adil',
      email: 'adil98@gmail.com',
      role: 'user',
      status: 'Active',
      toJSON() {
        return {
          id: this.userId,
          username: this.username,
          email: this.email,
          role: this.role,
          lastActive: 'Just now',
          status: this.status,
        };
      },
    };

    User.findOne.mockResolvedValue(null);
    User.countDocuments.mockResolvedValue(0);
    User.create.mockResolvedValue(mockUserDoc);

    const userLogin = await request(app).post('/api/auth/login').send({
      role: 'user',
      username: 'Adil',
      email: 'adil98@gmail.com',
    });
    expect(userLogin.status).toBe(200);
    expect(userLogin.body.user.email).toBe('adil98@gmail.com');

    // Regular user token cannot fetch users list
    const forbiddenRes = await request(app)
      .get('/api/auth/users')
      .set('Authorization', `Bearer ${userLogin.body.token}`);
    expect(forbiddenRes.status).toBe(403);

    // Admin token can fetch users list
    const adminLogin = await request(app).post('/api/auth/login').send({
      role: 'admin',
      username: 'admin',
      password: 'admin123',
    });
    User.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([mockUserDoc]),
    });

    const usersRes = await request(app)
      .get('/api/auth/users')
      .set('Authorization', `Bearer ${adminLogin.body.token}`);
    expect(usersRes.status).toBe(200);
    expect(usersRes.body.users).toHaveLength(1);
    expect(usersRes.body.users[0].email).toBe('adil98@gmail.com');
  });

  test('GET /api/artifacts returns artifacts list', async () => {
    const mockArtifact = {
      toJSON: () => ({
        id: 1,
        title: 'Apollo 11 Moon Landing',
        category: 'Science',
      }),
    };
    Artifact.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([mockArtifact]),
    });

    const res = await request(app).get('/api/artifacts');
    expect(res.status).toBe(200);
    expect(res.body.artifacts).toHaveLength(1);
    expect(res.body.artifacts[0].title).toBe('Apollo 11 Moon Landing');
  });

  test('Admin can create, update, and delete artifacts while unauthenticated requests are blocked', async () => {
    const unauthRes = await request(app).post('/api/artifacts').send({
      title: 'Test',
      category: 'Science',
      imageUrl: 'https://example.com/a.jpg',
      description: 'Desc',
    });
    expect(unauthRes.status).toBe(401);

    const adminLogin = await request(app).post('/api/auth/login').send({
      role: 'admin',
      username: 'admin',
      password: 'admin123',
    });
    const token = adminLogin.body.token;

    Artifact.create.mockResolvedValue({
      toJSON: () => ({
        id: 999,
        title: 'New Artifact',
        category: 'Islamic History',
        imageUrl: 'https://example.com/a.jpg',
        description: 'Details',
        isFavorite: false,
      }),
    });

    const createRes = await request(app)
      .post('/api/artifacts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        id: 999,
        title: 'New Artifact',
        category: 'Islamic History',
        imageUrl: 'https://example.com/a.jpg',
        description: 'Details',
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.artifact.title).toBe('New Artifact');

    Artifact.findOneAndUpdate.mockResolvedValue({
      toJSON: () => ({
        id: 999,
        title: 'Edited Artifact',
        category: 'Islamic History',
      }),
    });
    const editRes = await request(app)
      .put('/api/artifacts/999')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Edited Artifact' });
    expect(editRes.status).toBe(200);
    expect(editRes.body.artifact.title).toBe('Edited Artifact');

    Artifact.findOneAndDelete.mockResolvedValue({ artifactId: 999 });
    const delRes = await request(app)
      .delete('/api/artifacts/999')
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.deletedId).toBe(999);
  });
});
