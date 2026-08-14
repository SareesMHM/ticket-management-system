import { get } from './client';

export function fetchCustomers() {
  return get('/customers');
}

export function fetchAgents() {
  return get('/agents');
}

export function fetchCategories() {
  return get('/categories');
}

export function fetchDashboard() {
  return get('/dashboard');
}
