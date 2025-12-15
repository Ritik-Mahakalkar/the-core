import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Plus, Pencil, Trash2, Sun, Snowflake, Cloud, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { getSeasonPricing, saveSeasonPricing, SeasonPricing } from '@/data/pricingService';

const seasonIcons: Record<string, React.ElementType> = {
  'peak-summer': Sun,
  'peak-winter': Snowflake,
  'off-peak': Cloud
};

export function SeasonPricingSettings() {
  const [seasons, setSeasons] = useState<SeasonPricing[]>([]);
  const [editingSeason, setEditingSeason] = useState<SeasonPricing | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    startDate: '',
    endDate: '',
    multiplier: 1.0
  });

  useEffect(() => {
    setSeasons(getSeasonPricing());
  }, []);

  const handleToggle = (id: string) => {
    const updated = seasons.map(s => 
      s.id === id ? { ...s, isActive: !s.isActive } : s
    );
    setSeasons(updated);
    saveSeasonPricing(updated);
    toast.success('Season status updated');
  };

  const handleDelete = (id: string) => {
    const updated = seasons.filter(s => s.id !== id);
    setSeasons(updated);
    saveSeasonPricing(updated);
    toast.success('Season deleted');
  };

  const handleEdit = (season: SeasonPricing) => {
    setEditingSeason(season);
    setFormData({
      name: season.name,
      startDate: season.startDate,
      endDate: season.endDate,
      multiplier: season.multiplier
    });
    setIsDialogOpen(true);
  };

  const handleAdd = () => {
    setEditingSeason(null);
    setFormData({
      name: '',
      startDate: '',
      endDate: '',
      multiplier: 1.0
    });
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.startDate || !formData.endDate) {
      toast.error('Please fill all fields');
      return;
    }

    let updated: SeasonPricing[];
    
    if (editingSeason) {
      updated = seasons.map(s => 
        s.id === editingSeason.id 
          ? { ...s, ...formData }
          : s
      );
    } else {
      const newSeason: SeasonPricing = {
        id: `season-${Date.now()}`,
        ...formData,
        isActive: true
      };
      updated = [...seasons, newSeason];
    }

    setSeasons(updated);
    saveSeasonPricing(updated);
    setIsDialogOpen(false);
    toast.success(editingSeason ? 'Season updated' : 'Season added');
  };

  const getMultiplierColor = (multiplier: number) => {
    if (multiplier > 1.2) return 'bg-destructive/10 text-destructive border-destructive/30';
    if (multiplier < 0.9) return 'bg-secondary/10 text-secondary border-secondary/30';
    return 'bg-primary/10 text-primary border-primary/30';
  };

  const getMultiplierLabel = (multiplier: number) => {
    if (multiplier > 1) return `+${Math.round((multiplier - 1) * 100)}%`;
    if (multiplier < 1) return `-${Math.round((1 - multiplier) * 100)}%`;
    return 'Normal';
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Seasonal Pricing
          </CardTitle>
          <CardDescription>
            Configure peak and off-peak season rates
          </CardDescription>
        </div>
        <Button onClick={handleAdd} size="sm">
          <Plus className="h-4 w-4 mr-1" />
          Add Season
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {seasons.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No seasons configured. Add one to enable seasonal pricing.
          </div>
        ) : (
          seasons.map(season => {
            const Icon = seasonIcons[season.id] || Calendar;
            return (
              <div 
                key={season.id} 
                className={`flex items-center justify-between p-4 rounded-lg border ${
                  season.isActive ? 'bg-card' : 'bg-muted/30 opacity-60'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-full bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{season.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {season.startDate} to {season.endDate}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge 
                    variant="outline" 
                    className={getMultiplierColor(season.multiplier)}
                  >
                    {getMultiplierLabel(season.multiplier)}
                  </Badge>
                  <Switch 
                    checked={season.isActive}
                    onCheckedChange={() => handleToggle(season.id)}
                  />
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => handleEdit(season)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => handleDelete(season.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </CardContent>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSeason ? 'Edit Season' : 'Add Season'}</DialogTitle>
            <DialogDescription>
              Configure seasonal pricing multiplier for specific date ranges
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Season Name</Label>
              <Input 
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Peak Summer"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date (MM-DD)</Label>
                <Input 
                  value={formData.startDate}
                  onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                  placeholder="04-01"
                />
              </div>
              <div className="space-y-2">
                <Label>End Date (MM-DD)</Label>
                <Input 
                  value={formData.endDate}
                  onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                  placeholder="06-30"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Price Multiplier</Label>
              <Input 
                type="number"
                step="0.1"
                min="0.1"
                max="3"
                value={formData.multiplier}
                onChange={e => setFormData({ ...formData, multiplier: parseFloat(e.target.value) || 1 })}
              />
              <p className="text-xs text-muted-foreground">
                1.0 = normal price, 1.5 = 50% increase, 0.8 = 20% discount
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
