export interface CategoryFieldDef {
  key: string;
  label: string;
  placeholder?: string;
  type?: "text" | "select";
  options?: string[];
}

export interface CategoryServiceConfig {
  nameLabel: string;
  namePlaceholder: string;
  defaultUnit: string;
  unitOptions: string[];
  showDuration: boolean;
  fields: CategoryFieldDef[];
}

export function getServiceConfigForCategory(categoryName?: string | null): CategoryServiceConfig {
  const lower = (categoryName || "").toLowerCase();

  if (/restaurant|cafe|coffee|food|bakery|dining|bar|kitchen|pizza|sweet/.test(lower)) {
    return {
      nameLabel: "Dish / Menu Item Name",
      namePlaceholder: "e.g. Chicken Momo Platter / Cappuccino",
      defaultUnit: "NPR/plate",
      unitOptions: ["NPR", "NPR/plate", "NPR/serving", "NPR/cup", "NPR/kg"],
      showDuration: false,
      fields: [
        { key: "Cuisine Type", label: "Cuisine Type", placeholder: "e.g. Nepali, Continental, Cafe" },
        { key: "Dietary", label: "Dietary Option", type: "select", options: ["Veg", "Non-Veg", "Vegan", "Veg & Non-Veg"] },
        { key: "Serving Size", label: "Serving Size", placeholder: "e.g. 1 Person / 2 Persons" },
        { key: "Prep Time", label: "Preparation Time", placeholder: "e.g. 15-20 mins" },
      ],
    };
  }

  if (/salon|spa|beauty|barber|hair|nail|makeup|massage|wellness/.test(lower)) {
    return {
      nameLabel: "Treatment / Service Name",
      namePlaceholder: "e.g. Haircut & Styling / Deep Tissue Massage",
      defaultUnit: "NPR/session",
      unitOptions: ["NPR", "NPR/session", "NPR/hr"],
      showDuration: true,
      fields: [
        { key: "Target Audience", label: "Suitable For", type: "select", options: ["Unisex", "Women", "Men", "Kids"] },
        { key: "Specialist Level", label: "Specialist Level", placeholder: "e.g. Senior Stylist / Therapist" },
        { key: "Products Used", label: "Products / Brands Used", placeholder: "e.g. Organic Herbal / L'Oreal" },
      ],
    };
  }

  if (/clinic|hospital|health|dental|medical|doctor|lab|pharmacy|physio|eye/.test(lower)) {
    return {
      nameLabel: "Consultation / Procedure / Test Name",
      namePlaceholder: "e.g. General Consultation / Dental Scaling",
      defaultUnit: "NPR/visit",
      unitOptions: ["NPR", "NPR/visit", "NPR/test", "NPR/session"],
      showDuration: true,
      fields: [
        { key: "Specialist", label: "Doctor / Specialist", placeholder: "e.g. MD Physician / Dentist" },
        { key: "Consultation Mode", label: "Mode", type: "select", options: ["In-Clinic", "Home Visit", "Online & In-Clinic"] },
        { key: "Preparation", label: "Preparation / Notes", placeholder: "e.g. Fasting required / Bring reports" },
      ],
    };
  }

  if (/hotel|resort|homestay|lodge|travel|tour|hospitality/.test(lower)) {
    return {
      nameLabel: "Room / Tour Package Name",
      namePlaceholder: "e.g. Deluxe Mountain View Room / Pokhara 3D2N",
      defaultUnit: "NPR/night",
      unitOptions: ["NPR/night", "NPR/person", "NPR/package", "NPR"],
      showDuration: false,
      fields: [
        { key: "Room / Package Type", label: "Room / Package Type", placeholder: "e.g. Deluxe Double / Group Tour" },
        { key: "Max Guests", label: "Max Guests", placeholder: "e.g. 2 Adults, 1 Child" },
        { key: "Amenities Included", label: "Amenities Included", placeholder: "e.g. WiFi, Breakfast, AC, Parking" },
      ],
    };
  }

  if (/gym|fitness|yoga|pilates|sport|martial/.test(lower)) {
    return {
      nameLabel: "Membership / Class Name",
      namePlaceholder: "e.g. Monthly Gym Membership / Morning Yoga",
      defaultUnit: "NPR/month",
      unitOptions: ["NPR/month", "NPR/session", "NPR/year", "NPR"],
      showDuration: true,
      fields: [
        { key: "Plan Duration", label: "Plan / Validity", placeholder: "e.g. 1 Month / 3 Months / Drop-in" },
        { key: "Trainer Included", label: "Coaching", type: "select", options: ["Group Class", "Personal Trainer Included", "Self Access"] },
        { key: "Schedule", label: "Class / Access Hours", placeholder: "e.g. 6 AM - 9 PM" },
      ],
    };
  }

  if (/education|school|college|academy|institute|coaching|training|tuition/.test(lower)) {
    return {
      nameLabel: "Course / Program Name",
      namePlaceholder: "e.g. IELTS Preparation / Web Development Bootcamp",
      defaultUnit: "NPR/course",
      unitOptions: ["NPR/course", "NPR/month", "NPR/hr", "NPR"],
      showDuration: false,
      fields: [
        { key: "Course Duration", label: "Course Duration", placeholder: "e.g. 3 Months / 6 Weeks" },
        { key: "Delivery Mode", label: "Class Mode", type: "select", options: ["In-Person", "Online", "Hybrid"] },
        { key: "Batch Size", label: "Batch Size", placeholder: "e.g. Max 15 Students" },
        { key: "Certification", label: "Certification", placeholder: "e.g. Certificate Provided" },
      ],
    };
  }

  if (/auto|car|bike|repair|mechanic|plumb|electri|clean|home|tech|it|laptop|software/.test(lower)) {
    return {
      nameLabel: "Service / Repair Name",
      namePlaceholder: "e.g. Full Car Servicing / AC Deep Cleaning",
      defaultUnit: "NPR/service",
      unitOptions: ["NPR", "NPR/service", "NPR/hr", "NPR/visit"],
      showDuration: true,
      fields: [
        { key: "Service Location", label: "Service Location", type: "select", options: ["At Workshop / Store", "Home / On-Site", "Both"] },
        { key: "Warranty", label: "Warranty / Guarantee", placeholder: "e.g. 30 Days Service Warranty" },
        { key: "Turnaround Time", label: "Estimated Completion", placeholder: "e.g. 2-3 Hours / Same Day" },
      ],
    };
  }

  return {
    nameLabel: "Service / Offering Name",
    namePlaceholder: "e.g. Standard Package / Consultation",
    defaultUnit: "NPR",
    unitOptions: ["NPR", "NPR/hr", "NPR/session", "NPR/month", "NPR/service"],
    showDuration: true,
    fields: [
      { key: "Availability", label: "Service Mode", type: "select", options: ["In-Store / On-Site", "Home Delivery / Visit", "Online", "All"] },
      { key: "Highlights", label: "Key Highlights", placeholder: "e.g. Includes consultation & follow-up" },
    ],
  };
}

export function formatServicePrice(service: {
  price_type?: string | null;
  price?: number | null;
  price_max?: number | null;
  price_unit?: string | null;
}): string | null {
  const unit = service.price_unit || "NPR";
  if (service.price_type === "negotiable") {
    return "Price on Request";
  }
  if (service.price_type === "range" && service.price != null && service.price_max != null) {
    return `${unit} ${service.price} - ${service.price_max}`;
  }
  if (service.price != null) {
    return `${unit} ${service.price}`;
  }
  return null;
}
