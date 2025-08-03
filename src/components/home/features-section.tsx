import { Calendar, Ticket, Star, Tag } from "lucide-react";

interface FeatureProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function Feature({ icon, title, description }: FeatureProps) {
  return (
    <div className="group relative">
      <div className="glass-effect-strong rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 h-full transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 hover:scale-105 border border-border/50 hover:border-primary/30">
        <div className="h-10 w-10 sm:h-12 sm:w-12 bg-primary/20 rounded-lg sm:rounded-xl flex items-center justify-center mb-4 sm:mb-6 group-hover:bg-primary/30 transition-colors">
          {icon}
        </div>
        <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-3 sm:mb-4 group-hover:text-primary transition-colors">
          {title}
        </h3>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

export function FeaturesSection() {
  const features = [
    {
      icon: <Calendar className="h-6 w-6 text-primary" />,
      title: "Easy Booking",
      description:
        "Book your tickets in just a few clicks. Our streamlined booking process makes it simple to secure your seats for any showtime.",
    },
    {
      icon: <Ticket className="h-6 w-6 text-primary" />,
      title: "Best Prices",
      description:
        "Enjoy competitive pricing with special discounts for students, seniors, and group bookings. Great entertainment shouldn&apos;t break the bank.",
    },
    {
      icon: <Star className="h-6 w-6 text-primary" />,
      title: "Premium Experience",
      description:
        "State-of-the-art sound systems, crystal-clear projection, and comfortable seating ensure an unforgettable movie experience.",
    },
    {
      icon: <Tag className="h-6 w-6 text-primary" />,
      title: "Special Offers",
      description:
        "Take advantage of exclusive deals, loyalty rewards, and seasonal promotions. More entertainment for less money.",
    },
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-muted/20 to-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-10 sm:mb-12 lg:mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4 sm:mb-6">
            Why Choose Our Cinema?
          </h2>
          <p className="text-base sm:text-lg lg:text-xl text-muted-foreground max-w-3xl mx-auto">
            We&apos;re committed to providing you with the best movie-going experience
            possible. Here&apos;s what makes us special.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <Feature
              key={index}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
}