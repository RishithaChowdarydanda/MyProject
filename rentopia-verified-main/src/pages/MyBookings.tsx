import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Booking {
  _id: string;
  carId: {
    name: string;
    image_url: string;
    price_per_day: number;
  };
  customerName: string;
  contactNumber: string;
  pickupDate: string;
  dropDate: string;
  pickupLocation: string;
  dropLocation: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}

const MyBookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const contactNumber = localStorage.getItem("contactNumber");
      if (!contactNumber) {
        const userInput = prompt("Please enter your contact number to view bookings:");
        if (!userInput) {
          toast.error("Contact number is required to view bookings");
          setLoading(false);
          return;
        }
        localStorage.setItem("contactNumber", userInput);
      }

      const response = await fetch(`http://localhost:5005/api/bookings/${contactNumber || localStorage.getItem("contactNumber")}`);
      if (!response.ok) {
        throw new Error('Failed to fetch bookings');
      }
      const data = await response.json();
      setBookings(data);
    } catch (error: any) {
      toast.error("Failed to load bookings");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-500';
      case 'pending':
        return 'bg-yellow-500';
      case 'completed':
        return 'bg-blue-500';
      case 'rejected':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold text-foreground mb-8">My Bookings</h1>

        {bookings.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">No bookings found</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {bookings.map((booking) => {
              const car = booking.carId || {
                name: 'Car not available',
                image_url: 'https://via.placeholder.com/600x400?text=No+image',
                price_per_day: 0,
              };

              return (
                <Card key={booking._id} className="shadow-[var(--shadow-medium)]">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle>{car.name}</CardTitle>
                    <Badge className={getStatusColor(booking.status)}>{booking.status}</Badge>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <img
                          src={car.image_url?.toString().startsWith('http') ? car.image_url : `http://localhost:5005/images/${car.image_url?.toString().split('/').pop()}`}
                          alt={car.name}
                          onError={(e) => {
                            const target = e.currentTarget as HTMLImageElement;
                            const imageName = car.image_url?.toString().split('/').pop()?.split('.')[0];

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
                              target.src = `https://via.placeholder.com/600x400?text=${encodeURIComponent(car.name)}`;
                              target.dataset.errored = 'final';
                            }
                          }}
                          className="w-full h-48 object-cover rounded-lg"
                        />
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Customer Name</p>
                          <p className="font-medium">{booking.customerName}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Contact Number</p>
                          <p className="font-medium">{booking.contactNumber}</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <p className="text-sm text-muted-foreground">Pickup Date</p>
                            <p className="font-medium">
                              {booking.pickupDate ? format(new Date(booking.pickupDate), "PPP") : 'N/A'}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm text-muted-foreground">Drop Date</p>
                            <p className="font-medium">
                              {booking.dropDate ? format(new Date(booking.dropDate), "PPP") : 'N/A'}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Pickup Location</p>
                          <p className="font-medium">{booking.pickupLocation || 'N/A'}</p>
                        </div>

                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Drop Location</p>
                          <p className="font-medium">{booking.dropLocation || 'N/A'}</p>
                        </div>

                        <div className="pt-4 border-t border-border">
                          <div className="flex justify-between items-baseline">
                            <p className="text-sm text-muted-foreground">Total Amount</p>
                            <p className="text-2xl font-bold text-primary">₹{booking.totalAmount}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
