import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Loader2 } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";

const Booking = () => {
  const { carId } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [customerName, setCustomerName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [pickupLocation, setPickupLocation] = useState("");
  const [dropLocation, setDropLocation] = useState("");

  useEffect(() => {
    if (carId) {
      fetchCar();
    }
  }, [carId]);

  useEffect(() => {
    if (carId) {
      fetchCar();
    }
  }, [carId]);

  const fetchCar = async () => {
    try {
      console.log('Fetching car with ID:', carId); // Debug log
      const response = await fetch(`http://localhost:5005/api/cars/${carId}`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch car details');
      }

      console.log('Fetched car data:', data); // Debug log
      setCar(data);
    } catch (error: any) {
      console.error('Error fetching car:', error); // Debug log
      toast.error(error.message || "Failed to load car details");
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalPrice = () => {
    if (!startDate || !endDate || !car) return 0;
    const days = differenceInDays(endDate, startDate) + 1;
    return days * car.price_per_day;
  };

    const handleBooking = async () => {
    if (!startDate || !endDate) {
      toast.error("Please select both start and end dates");
      return;
    }

    if (!customerName || !contactNumber || !pickupLocation || !dropLocation) {
      toast.error("Please fill in all required fields");
      return;
    }

    setBooking(true);

    try {
      console.log('Sending booking request with data:', {
        carId,
        customerName,
        contactNumber,
        pickupDate: format(startDate, "yyyy-MM-dd"),
        dropDate: format(endDate, "yyyy-MM-dd"),
        pickupLocation,
        dropLocation
      });

      const response = await fetch('http://localhost:5005/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          carId,
          customerName,
          contactNumber,
          pickupDate: format(startDate, "yyyy-MM-dd"),
          dropDate: format(endDate, "yyyy-MM-dd"),
          pickupLocation,
          dropLocation,
          totalAmount: calculateTotalPrice()
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('Server response:', errorData);
        throw new Error(errorData || 'Failed to create booking');
      }

      const data = await response.json();
      console.log('Booking response:', data);

  toast.success("Booking created successfully!");
  localStorage.setItem("contactNumber", contactNumber); // Save for My Bookings page
  // Route for bookings page is "/bookings" (not "/my-bookings")
  navigate("/bookings");
    } catch (error: any) {
      console.error('Booking error:', error);
      toast.error(error.message || "Failed to create booking");
    } finally {
      setBooking(false);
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

  if (!car) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-12 text-center">
          <p className="text-muted-foreground text-lg">Car not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-8">Book Your Car</h1>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="shadow-[var(--shadow-medium)]">
              <CardHeader>
                <CardTitle>Car Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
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
                      target.src = `https://via.placeholder.com/400x300?text=${encodeURIComponent(car.name)}`;
                      target.dataset.errored = 'final';
                    }
                  }}
                  className="w-full h-64 object-cover rounded-lg"
                />
                <h2 className="text-2xl font-semibold">{car.name}</h2>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Type:</span>
                    <span className="ml-2 capitalize font-medium">{car.car_type}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Fuel:</span>
                    <span className="ml-2 capitalize font-medium">{car.fuel_type}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Transmission:</span>
                    <span className="ml-2 capitalize font-medium">{car.transmission}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Seats:</span>
                    <span className="ml-2 font-medium">{car.seats}</span>
                  </div>
                </div>
                <div className="pt-4 border-t border-border">
                  <div className="text-3xl font-bold text-primary">
                    ₹{car.price_per_day}
                    <span className="text-sm text-muted-foreground font-normal">/day</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-[var(--shadow-medium)]">
              <CardHeader>
                <CardTitle>Booking Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Customer Name</Label>
                  <Input
                    placeholder="Enter your full name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Contact Number</Label>
                  <Input
                    placeholder="Enter your contact number"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                  />
                </div>

                {/* Government proof removed - now optional and not collected in the form */}

                <div className="space-y-2">
                  <Label>Pickup Location</Label>
                  <Input
                    placeholder="Enter pickup location"
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Drop Location</Label>
                  <Input
                    placeholder="Enter drop location"
                    value={dropLocation}
                    onChange={(e) => setDropLocation(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !startDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {startDate ? format(startDate, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={startDate}
                        onSelect={setStartDate}
                        disabled={(date) => date < new Date()}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !endDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {endDate ? format(endDate, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={setEndDate}
                        disabled={(date) => !startDate || date <= startDate}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {startDate && endDate && (
                  <div className="p-4 bg-muted rounded-lg space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Duration:</span>
                      <span className="font-medium">
                        {differenceInDays(endDate, startDate) + 1} days
                      </span>
                    </div>
                    <div className="flex justify-between text-lg font-semibold">
                      <span>Total Price:</span>
                      <span className="text-primary">₹{calculateTotalPrice()}</span>
                    </div>
                  </div>
                )}

                <Button
                  variant="hero"
                  size="lg"
                  className="w-full"
                  onClick={handleBooking}
                  disabled={booking || !startDate || !endDate || !customerName || !contactNumber || !pickupLocation || !dropLocation}
                >
                  {booking ? "Processing..." : "Confirm Booking"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Booking;
