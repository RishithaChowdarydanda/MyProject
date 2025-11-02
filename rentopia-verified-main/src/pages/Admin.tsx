import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Check, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";

const Admin = () => {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<any[]>([]);
  const [verifications, setVerifications] = useState<any[]>([]);

  useEffect(() => {
    checkAdminAccess();
  }, []);

  const checkAdminAccess = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      toast.error("Please login to access admin panel");
      navigate("/auth");
      return;
    }

    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", session.user.id)
      .eq("role", "admin")
      .single();

    if (!data) {
      toast.error("You don't have admin access");
      navigate("/");
      return;
    }

    setIsAdmin(true);
    fetchBookings();
    fetchVerifications();
    setLoading(false);
  };

  const fetchBookings = async () => {
    const { data, error } = await supabase
      .from("bookings")
      .select(`
        *,
        cars (*),
        profiles (full_name)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load bookings");
      return;
    }

    setBookings(data || []);
  };

  const fetchVerifications = async () => {
    const { data, error } = await supabase
      .from("id_verifications")
      .select(`
        *,
        profiles (full_name)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load verifications");
      return;
    }

    setVerifications(data || []);
  };

  const updateBookingStatus = async (bookingId: string, status: "pending" | "confirmed" | "completed" | "cancelled") => {
    const { error } = await supabase
      .from("bookings")
      .update({ status })
      .eq("id", bookingId);

    if (error) {
      toast.error("Failed to update booking");
      return;
    }

    toast.success(`Booking ${status}`);
    fetchBookings();
  };

  const updateVerificationStatus = async (
    verificationId: string,
    status: string,
    reason?: string
  ) => {
    const updates: any = {
      verification_status: status,
    };

    if (status === "verified") {
      updates.verified_at = new Date().toISOString();
    } else if (status === "rejected" && reason) {
      updates.rejected_reason = reason;
    }

    const { error } = await supabase
      .from("id_verifications")
      .update(updates)
      .eq("id", verificationId);

    if (error) {
      toast.error("Failed to update verification");
      return;
    }

    toast.success(`Verification ${status}`);
    fetchVerifications();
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

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold text-foreground mb-8">Admin Dashboard</h1>

        <Tabs defaultValue="bookings">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
            <TabsTrigger value="verifications">ID Verifications</TabsTrigger>
          </TabsList>

          <TabsContent value="bookings" className="mt-6">
            <div className="grid gap-4">
              {bookings.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No bookings yet</p>
              ) : (
                bookings.map((booking) => (
                  <Card key={booking.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-xl">{booking.cars.name}</CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">
                            Customer: {booking.profiles.full_name}
                          </p>
                        </div>
                        <Badge
                          className={
                            booking.status === "confirmed"
                              ? "bg-green-500"
                              : booking.status === "pending"
                              ? "bg-yellow-500"
                              : booking.status === "completed"
                              ? "bg-blue-500"
                              : "bg-red-500"
                          }
                        >
                          {booking.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <span className="text-sm text-muted-foreground">Start Date</span>
                          <p className="font-medium">
                            {format(new Date(booking.start_date), "MMM dd, yyyy")}
                          </p>
                        </div>
                        <div>
                          <span className="text-sm text-muted-foreground">End Date</span>
                          <p className="font-medium">
                            {format(new Date(booking.end_date), "MMM dd, yyyy")}
                          </p>
                        </div>
                        <div>
                          <span className="text-sm text-muted-foreground">Total Price</span>
                          <p className="font-medium text-primary">₹{booking.total_price}</p>
                        </div>
                        <div>
                          <span className="text-sm text-muted-foreground">Booked On</span>
                          <p className="font-medium">
                            {format(new Date(booking.created_at), "MMM dd, yyyy")}
                          </p>
                        </div>
                      </div>
                      {booking.status === "pending" && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => updateBookingStatus(booking.id, "confirmed")}
                          >
                            Confirm
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => updateBookingStatus(booking.id, "cancelled")}
                          >
                            Cancel
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="verifications" className="mt-6">
            <div className="grid gap-4">
              {verifications.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No ID verifications yet
                </p>
              ) : (
                verifications.map((verification) => (
                  <Card key={verification.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-xl">
                            {verification.profiles.full_name}
                          </CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">
                            Document: {verification.document_type}
                          </p>
                        </div>
                        <Badge
                          className={
                            verification.verification_status === "verified"
                              ? "bg-green-500"
                              : verification.verification_status === "pending"
                              ? "bg-yellow-500"
                              : "bg-red-500"
                          }
                        >
                          {verification.verification_status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <a
                            href={verification.document_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            View Document
                          </a>
                        </div>
                        {verification.verification_status === "pending" && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() =>
                                updateVerificationStatus(verification.id, "verified")
                              }
                              className="gap-2"
                            >
                              <Check className="h-4 w-4" />
                              Verify
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() =>
                                updateVerificationStatus(
                                  verification.id,
                                  "rejected",
                                  "Document not clear"
                                )
                              }
                              className="gap-2"
                            >
                              <X className="h-4 w-4" />
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;
