import { useState, useEffect } from "react";
import { Plus, Package, Wrench, AlertTriangle, Trash2, Edit, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  getInventoryItems,
  getMaintenanceSchedules,
  deleteInventoryItem,
  deleteMaintenanceSchedule,
  completeMaintenanceTask,
  InventoryItem,
  MaintenanceSchedule
} from "@/data/inventoryService";
import { getAllRooms } from "@/data/roomService";
import { Room } from "@/data/types";
import NewInventoryDialog from "@/components/inventory/NewInventoryDialog";
import EditInventoryDialog from "@/components/inventory/EditInventoryDialog";
import NewMaintenanceDialog from "@/components/inventory/NewMaintenanceDialog";
import EditMaintenanceDialog from "@/components/inventory/EditMaintenanceDialog";

export default function InventoryPage() {
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [maintenanceSchedules, setMaintenanceSchedules] = useState<MaintenanceSchedule[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isNewInventoryOpen, setIsNewInventoryOpen] = useState(false);
  const [isNewMaintenanceOpen, setIsNewMaintenanceOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [editingMaintenance, setEditingMaintenance] = useState<MaintenanceSchedule | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [items, schedules] = await Promise.all([
        getInventoryItems(),
        getMaintenanceSchedules()
      ]);
      setInventoryItems(items);
      setMaintenanceSchedules(schedules);
      setRooms(getAllRooms());
    } catch (error) {
      console.error("Error fetching inventory data:", error);
      toast.error("Failed to load inventory data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteItem = async (id: string) => {
    try {
      await deleteInventoryItem(id);
      setInventoryItems(prev => prev.filter(item => item.id !== id));
      toast.success("Item deleted");
    } catch (error) {
      toast.error("Failed to delete item");
    }
  };

  const handleDeleteMaintenance = async (id: string) => {
    try {
      await deleteMaintenanceSchedule(id);
      setMaintenanceSchedules(prev => prev.filter(s => s.id !== id));
      toast.success("Maintenance task deleted");
    } catch (error) {
      toast.error("Failed to delete maintenance task");
    }
  };

  const handleCompleteMaintenance = async (schedule: MaintenanceSchedule) => {
    try {
      const updated = await completeMaintenanceTask(schedule.id, schedule.frequency);
      setMaintenanceSchedules(prev => prev.map(s => s.id === updated.id ? updated : s));
      toast.success("Task marked as complete");
    } catch (error) {
      toast.error("Failed to complete task");
    }
  };

  const getRoomName = (roomId: string) => {
    const room = rooms.find(r => r.id === roomId);
    return room?.name || 'Unknown Room';
  };

  const isLowStock = (item: InventoryItem) => item.quantity <= item.min_quantity;
  const isOverdue = (schedule: MaintenanceSchedule) => new Date(schedule.next_due) < new Date() && schedule.status !== 'completed';

  const lowStockCount = inventoryItems.filter(isLowStock).length;
  const overdueCount = maintenanceSchedules.filter(isOverdue).length;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'outline';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
          <p className="text-muted-foreground">Track supplies and maintenance schedules</p>
        </div>
      </div>

      {/* Alert Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {lowStockCount > 0 && (
          <Card className="border-amber-500/50 bg-amber-500/10">
            <CardContent className="flex items-center gap-4 py-4">
              <AlertTriangle className="h-8 w-8 text-amber-500" />
              <div>
                <p className="font-semibold text-amber-700 dark:text-amber-400">{lowStockCount} Low Stock Items</p>
                <p className="text-sm text-muted-foreground">Items below minimum quantity</p>
              </div>
            </CardContent>
          </Card>
        )}
        {overdueCount > 0 && (
          <Card className="border-destructive/50 bg-destructive/10">
            <CardContent className="flex items-center gap-4 py-4">
              <Wrench className="h-8 w-8 text-destructive" />
              <div>
                <p className="font-semibold text-destructive">{overdueCount} Overdue Tasks</p>
                <p className="text-sm text-muted-foreground">Maintenance tasks need attention</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Tabs defaultValue="inventory" className="space-y-4">
        <TabsList>
          <TabsTrigger value="inventory" className="gap-2">
            <Package className="h-4 w-4" />
            Supplies ({inventoryItems.length})
          </TabsTrigger>
          <TabsTrigger value="maintenance" className="gap-2">
            <Wrench className="h-4 w-4" />
            Maintenance ({maintenanceSchedules.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setIsNewInventoryOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Inventory Items</CardTitle>
            </CardHeader>
            <CardContent>
              {inventoryItems.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No inventory items yet</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Min Qty</TableHead>
                      <TableHead>Unit Cost</TableHead>
                      <TableHead>Supplier</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inventoryItems.map((item) => (
                      <TableRow key={item.id} className={isLowStock(item) ? 'bg-amber-500/10' : ''}>
                        <TableCell className="font-medium">
                          {item.name}
                          {isLowStock(item) && (
                            <Badge variant="outline" className="ml-2 text-amber-600 border-amber-600">
                              Low Stock
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>{item.category}</TableCell>
                        <TableCell>{item.quantity} {item.unit}</TableCell>
                        <TableCell>{item.min_quantity} {item.unit}</TableCell>
                        <TableCell>₹{item.cost_per_unit}</TableCell>
                        <TableCell>{item.supplier || '-'}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => setEditingItem(item)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteItem(item.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maintenance" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setIsNewMaintenanceOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Task
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Maintenance Schedules</CardTitle>
            </CardHeader>
            <CardContent>
              {maintenanceSchedules.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No maintenance tasks scheduled</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Task</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>Frequency</TableHead>
                      <TableHead>Next Due</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {maintenanceSchedules.map((schedule) => (
                      <TableRow key={schedule.id} className={isOverdue(schedule) ? 'bg-destructive/10' : ''}>
                        <TableCell className="font-medium">
                          {schedule.task_name}
                          {isOverdue(schedule) && (
                            <Badge variant="destructive" className="ml-2">Overdue</Badge>
                          )}
                        </TableCell>
                        <TableCell>{getRoomName(schedule.room_id)}</TableCell>
                        <TableCell className="capitalize">{schedule.frequency}</TableCell>
                        <TableCell>{format(new Date(schedule.next_due), 'MMM dd, yyyy')}</TableCell>
                        <TableCell>
                          <Badge variant={getPriorityColor(schedule.priority) as any} className="capitalize">
                            {schedule.priority}
                          </Badge>
                        </TableCell>
                        <TableCell className="capitalize">{schedule.status}</TableCell>
                        <TableCell className="text-right">
                          {schedule.status !== 'completed' && (
                            <Button variant="ghost" size="icon" onClick={() => handleCompleteMaintenance(schedule)} title="Mark Complete">
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            </Button>
                          )}
                          <Button variant="ghost" size="icon" onClick={() => setEditingMaintenance(schedule)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteMaintenance(schedule.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <NewInventoryDialog 
        open={isNewInventoryOpen} 
        onOpenChange={setIsNewInventoryOpen}
        onSuccess={fetchData}
      />
      <EditInventoryDialog 
        item={editingItem}
        onOpenChange={(open) => !open && setEditingItem(null)}
        onSuccess={fetchData}
      />
      <NewMaintenanceDialog 
        open={isNewMaintenanceOpen} 
        onOpenChange={setIsNewMaintenanceOpen}
        rooms={rooms}
        onSuccess={fetchData}
      />
      <EditMaintenanceDialog 
        schedule={editingMaintenance}
        onOpenChange={(open) => !open && setEditingMaintenance(null)}
        rooms={rooms}
        onSuccess={fetchData}
      />
    </div>
  );
}
