import { supabase } from "@/integrations/supabase/client";

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  min_quantity: number;
  unit: string;
  cost_per_unit: number;
  supplier: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface MaintenanceSchedule {
  id: string;
  room_id: string;
  task_name: string;
  description: string | null;
  frequency: string;
  last_completed: string | null;
  next_due: string;
  assigned_to: string | null;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string;
}

export const inventoryCategories = [
  'Toiletries',
  'Linens',
  'Cleaning Supplies',
  'Kitchen Supplies',
  'Electronics',
  'Furniture',
  'Other'
];

export const maintenanceFrequencies = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'bi-weekly', label: 'Bi-Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'one-time', label: 'One-Time' }
];

// Inventory Items
export async function getInventoryItems(): Promise<InventoryItem[]> {
  const { data, error } = await supabase
    .from('inventory_items')
    .select('*')
    .order('category', { ascending: true });
  
  if (error) throw error;
  return (data || []) as InventoryItem[];
}

export async function createInventoryItem(item: Omit<InventoryItem, 'id' | 'created_at' | 'updated_at'>): Promise<InventoryItem> {
  const { data, error } = await supabase
    .from('inventory_items')
    .insert(item)
    .select()
    .single();
  
  if (error) throw error;
  return data as InventoryItem;
}

export async function updateInventoryItem(id: string, updates: Partial<InventoryItem>): Promise<InventoryItem> {
  const { data, error } = await supabase
    .from('inventory_items')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data as InventoryItem;
}

export async function deleteInventoryItem(id: string): Promise<void> {
  const { error } = await supabase
    .from('inventory_items')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

export async function getLowStockItems(): Promise<InventoryItem[]> {
  const { data, error } = await supabase
    .from('inventory_items')
    .select('*')
    .filter('quantity', 'lte', supabase.rpc ? 'min_quantity' : 5);
  
  if (error) throw error;
  
  // Filter on client side since we can't do column comparison in Supabase easily
  return (data || []).filter((item: InventoryItem) => item.quantity <= item.min_quantity);
}

// Maintenance Schedules
export async function getMaintenanceSchedules(): Promise<MaintenanceSchedule[]> {
  const { data, error } = await supabase
    .from('maintenance_schedules')
    .select('*')
    .order('next_due', { ascending: true });
  
  if (error) throw error;
  return (data || []) as MaintenanceSchedule[];
}

export async function createMaintenanceSchedule(schedule: Omit<MaintenanceSchedule, 'id' | 'created_at' | 'updated_at'>): Promise<MaintenanceSchedule> {
  const { data, error } = await supabase
    .from('maintenance_schedules')
    .insert(schedule)
    .select()
    .single();
  
  if (error) throw error;
  return data as MaintenanceSchedule;
}

export async function updateMaintenanceSchedule(id: string, updates: Partial<MaintenanceSchedule>): Promise<MaintenanceSchedule> {
  const { data, error } = await supabase
    .from('maintenance_schedules')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data as MaintenanceSchedule;
}

export async function deleteMaintenanceSchedule(id: string): Promise<void> {
  const { error } = await supabase
    .from('maintenance_schedules')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

export async function getOverdueMaintenanceTasks(): Promise<MaintenanceSchedule[]> {
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('maintenance_schedules')
    .select('*')
    .lt('next_due', now)
    .neq('status', 'completed')
    .order('next_due', { ascending: true });
  
  if (error) throw error;
  return (data || []) as MaintenanceSchedule[];
}

export async function completeMaintenanceTask(id: string, frequency: string): Promise<MaintenanceSchedule> {
  const now = new Date();
  let nextDue = new Date();
  
  switch (frequency) {
    case 'daily':
      nextDue.setDate(now.getDate() + 1);
      break;
    case 'weekly':
      nextDue.setDate(now.getDate() + 7);
      break;
    case 'bi-weekly':
      nextDue.setDate(now.getDate() + 14);
      break;
    case 'monthly':
      nextDue.setMonth(now.getMonth() + 1);
      break;
    case 'quarterly':
      nextDue.setMonth(now.getMonth() + 3);
      break;
    case 'yearly':
      nextDue.setFullYear(now.getFullYear() + 1);
      break;
    default:
      nextDue = now;
  }

  const updates: Partial<MaintenanceSchedule> = {
    last_completed: now.toISOString(),
    status: frequency === 'one-time' ? 'completed' : 'pending',
    next_due: nextDue.toISOString()
  };

  return updateMaintenanceSchedule(id, updates);
}
