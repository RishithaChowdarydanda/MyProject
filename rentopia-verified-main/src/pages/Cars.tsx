import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { CarCard } from "@/components/CarCard";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface Car {
  _id: string;
  name: string;
  image_url: string;
  price_per_day: number;
  car_type: string;
  fuel_type: string;
  transmission: string;
  seats: number;
  available: boolean;
}

const Cars = () => {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    try {
  const response = await fetch('http://localhost:5005/api/cars');
      if (!response.ok) {
        throw new Error('Failed to fetch cars');
      }
      const data = await response.json();
      console.log('Fetched cars:', data); // Debug log
      setCars(data || []);
    } catch (error: any) {
      toast.error("Failed to load cars: " + (error.message || 'Unknown error'));
      console.error('Error fetching cars:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Our Premium Fleet
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Choose from our wide range of vehicles to suit your needs
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : cars.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">
              No cars available at the moment. Please check back later.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cars.map((car) => (
              <CarCard
                key={car._id}
                id={car._id}
                name={car.name}
                imageUrl={car.image_url}
                pricePerDay={car.price_per_day}
                carType={car.car_type}
                fuelType={car.fuel_type}
                transmission={car.transmission}
                seats={car.seats}
                available={car.available}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Cars;
