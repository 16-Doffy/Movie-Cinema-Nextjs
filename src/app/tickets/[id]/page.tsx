import { TicketInformation } from "@/components/tickets/TicketInformation";

interface TicketPageProps {
  params: {
    id: string;
  };
}

export default function TicketPage({ params }: TicketPageProps) {
  const ticket = {
    id: params.id,
    movieTitle: "The Dark Knight",
    showtime: "March 20, 2024 at 19:30",
    purchaseDate: "Theater 1 - IMAX",
    totalAmount: 25.99,
    seats: [
      { id: "A1", seat_row: "A", seat_column: "1" },
      { id: "A2", seat_row: "A", seat_column: "2" },
    ],
    status: "active" as const,
  };

  return (
    // <div className="min-h-screen bg-background py-12">
    <div className="min-h-screen bg-background py-8 md:py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-center mb-2 text-foreground">
          Your Order Details
        </h1>
        <p className="text-muted-foreground text-center mb-8">
          Please keep this ticket for your reference
        </p>
        <TicketCard ticket={ticket} />
      </div>
    </div>
  );
}