import { useState, useEffect } from "react";
import { AlertTriangle, Wrench, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { getLowStockItems, getOverdueMaintenanceTasks, InventoryItem, MaintenanceSchedule } from "@/data/inventoryService";

export default function InventoryAlerts() {
  const [lowStock, setLowStock] = useState<InventoryItem[]>([]);
  const [overdueTasks, setOverdueTasks] = useState<MaintenanceSchedule[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const [stockItems, tasks] = await Promise.all([
          getLowStockItems(),
          getOverdueMaintenanceTasks()
        ]);
        setLowStock(stockItems);
        setOverdueTasks(tasks);
      } catch (error) {
        console.error("Error fetching inventory alerts:", error);
      }
    };
    fetchAlerts();
  }, []);

  if (lowStock.length === 0 && overdueTasks.length === 0) {
    return null;
  }

  return (
    <Card className="border-amber-500/30 bg-gradient-to-br from-amber-500/5 to-red-500/5">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <AlertTriangle className="h-5 w-5 text-amber-500" />
          Inventory Alerts
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {lowStock.length > 0 && (
          <div 
            className="flex items-center gap-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 cursor-pointer hover:bg-amber-500/20 transition-colors"
            onClick={() => navigate('/inventory')}
          >
            <Package className="h-5 w-5 text-amber-600" />
            <div className="flex-1">
              <p className="text-sm font-medium">Low Stock Items</p>
              <p className="text-xs text-muted-foreground">
                {lowStock.slice(0, 3).map(i => i.name).join(', ')}
                {lowStock.length > 3 && ` +${lowStock.length - 3} more`}
              </p>
            </div>
            <Badge variant="outline" className="text-amber-600 border-amber-600">
              {lowStock.length}
            </Badge>
          </div>
        )}

        {overdueTasks.length > 0 && (
          <div 
            className="flex items-center gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20 cursor-pointer hover:bg-destructive/20 transition-colors"
            onClick={() => navigate('/inventory')}
          >
            <Wrench className="h-5 w-5 text-destructive" />
            <div className="flex-1">
              <p className="text-sm font-medium">Overdue Maintenance</p>
              <p className="text-xs text-muted-foreground">
                {overdueTasks.slice(0, 3).map(t => t.task_name).join(', ')}
                {overdueTasks.length > 3 && ` +${overdueTasks.length - 3} more`}
              </p>
            </div>
            <Badge variant="destructive">
              {overdueTasks.length}
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
