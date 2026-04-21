import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  // Use sessionStorage to isolate active login sessions to specific tabs!
  const [user, setUser] = useState(() => {
    const savedUser = sessionStorage.getItem('mprrt_currentUser');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  
  // Use localStorage so the entire browser shares the registered users & approvals database
  const [users, setUsers] = useState(() => {
    const savedUsers = localStorage.getItem('mprrt_users');
    if (savedUsers) return JSON.parse(savedUsers);
    return [
      {
        id: 'usr_mock_1',
        name: 'dhanunjai',
        email: 'dhanunjai@gmail.com',
        password: '123', 
        role: 'ADMIN',
        isApproved: true,
        status: 'APPROVED'
      }
    ];
  });

  // Sync to database
  useEffect(() => {
    localStorage.setItem('mprrt_users', JSON.stringify(users));
  }, [users]);

  // Sync session
  useEffect(() => {
    if (user) {
      sessionStorage.setItem('mprrt_currentUser', JSON.stringify(user));
    } else {
      sessionStorage.removeItem('mprrt_currentUser');
    }
  }, [user]);

  // Instantly sync users DB updates that occur in other tabs
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'mprrt_users' && e.newValue) {
        setUsers(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const login = (email, password) => {
    const existingUser = users.find(u => u.email === email && u.password === password);
    
    if (existingUser) {
      setUser(existingUser);
      return existingUser;
    }
    
    throw new Error('Invalid credentials');
  };

  const register = (data) => {
    if (users.find(u => u.email === data.email)) {
      throw new Error('Email already registered');
    }

    const isApproved = data.role === 'CITIZEN' || data.role === 'ADMIN' ? true : false;
    
    const newUser = {
      id: Math.random().toString(36).substr(2, 9),
      name: data.name,
      email: data.email,
      password: data.password, 
      role: data.role,
      isApproved,
      status: isApproved ? 'APPROVED' : 'PENDING'
    };
    
    setUsers(prev => [...prev, newUser]);
    setUser(newUser);
    return newUser;
  };

  const addUserAsAdmin = (data) => {
    if (users.find(u => u.email === data.email)) {
      throw new Error('Email already registered');
    }

    const newUser = {
      id: Math.random().toString(36).substr(2, 9),
      name: data.name,
      email: data.email,
      password: data.password || 'password123',
      role: data.role,
      isApproved: true,
      status: 'APPROVED'
    };
    
    setUsers(prev => [...prev, newUser]);
    return newUser;
  };

  const approveUser = (id) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, isApproved: true, status: 'APPROVED' } : u));
  };

  const rejectUser = (id) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, isApproved: false, status: 'REJECTED' } : u));
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, users, login, register, addUserAsAdmin, logout, approveUser, rejectUser }}>
      {children}
    </AuthContext.Provider>
  );
};
