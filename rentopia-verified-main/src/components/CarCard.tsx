import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Car, Users, Fuel, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface CarCardProps {
  id: string;
  name: string;
  imageUrl: string;
  pricePerDay: number;
  carType: string;
  fuelType: string;
  transmission: string;
  seats: number;
  available: boolean;
}

export const CarCard = ({
  id,
  name,
  imageUrl,
  pricePerDay,
  carType,
  fuelType,
  transmission,
  seats,
  available,
}: CarCardProps) => {
  const navigate = useNavigate();

  return (
    <Card className="overflow-hidden hover:shadow-[var(--shadow-medium)] transition-all duration-300 border-border">
      <div className="relative h-48 overflow-hidden bg-muted">
        <img
          src={`http://localhost:5005/images/${imageUrl.split('/').pop()}`}
          alt={name}
          onError={(e) => {
            const target = e.currentTarget as HTMLImageElement;
            const imageName = imageUrl.split('/').pop()?.split('.')[0];
            
            if (!target.dataset.errored) {
              // Try SVG first
              target.src = `http://localhost:5005/images/${imageName}.svg`;
              target.dataset.errored = 'svg';
            } else if (target.dataset.errored === 'svg') {
              // If SVG fails, try JPG
              target.src = `http://localhost:5005/images/${imageName}.jpg`;
              target.dataset.errored = 'jpg';
            } else {
              // If both fail, use placeholder
              target.src = `https://via.placeholder.com/400x300?text=${encodeURIComponent(name)}`;
              target.dataset.errored = 'final';
            }
          }}
          className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
        />
        {!available && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
            <Badge variant="destructive" className="text-lg px-4 py-2">
              Not Available
            </Badge>
          </div>
        )}
      </div>

      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between">
          <h3 className="text-xl font-semibold text-foreground">{name}</h3>
          <Badge className="bg-primary text-primary-foreground capitalize">
            {carType}
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{seats} Seats</span>
          </div>
          <div className="flex items-center gap-1">
            <Fuel className="h-4 w-4" />
            <span className="capitalize">{fuelType}</span>
          </div>
          <div className="flex items-center gap-1">
            <Settings className="h-4 w-4" />
            <span className="capitalize">{transmission}</span>
          </div>
        </div>

        <div className="pt-2 border-t border-border">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-primary">₹{pricePerDay}</span>
            <span className="text-sm text-muted-foreground">/day</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button
          variant="hero"
          size="lg"
          className="w-full"
          disabled={!available}
          onClick={() => navigate(`/booking/${id}`)}
        >
          <Car className="h-4 w-4 mr-2" />
          {available ? 'Book Now' : 'Not Available'}
        </Button>
      </CardFooter>
    </Card>
  );
};
