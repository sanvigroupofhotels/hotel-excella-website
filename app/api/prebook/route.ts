import { NextRequest, NextResponse } from "next/server"
import {
  buildTrackedBookingUrl,
  sanitizeWebsiteAttribution,
} from "@/lib/attribution"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      guestName,
      mobile,
      email,
      checkIn,
      checkOut,
      adults,
      children,
      rooms = "1",
      roomPreference,
      specialRequests,
      attribution,
    } = body
    const cleanAttribution = sanitizeWebsiteAttribution(attribution)
    const submissionTimestamp = new Date().toISOString()


    const calculateStayNights = (startDate: string, endDate: string) => {
      if (!startDate || !endDate) return 0
      const start = new Date(`${startDate}T00:00:00`)
      const end = new Date(`${endDate}T00:00:00`)
      const diff = end.getTime() - start.getTime()
      if (Number.isNaN(diff) || diff <= 0) return 0
      return Math.ceil(diff / (1000 * 60 * 60 * 24))
    }

    const stayNights = calculateStayNights(checkIn, checkOut)

    // Format the email content for hotel
    const hotelEmailSubject = "New Booking Request - Hotel Excella"
    const hotelEmailBody = `
New Booking Request Received

Guest Details:
--------------
Name: ${guestName}
Mobile: ${mobile}
Email: ${email}

Booking Details:
----------------
Check-in Date: ${checkIn}
Check-out Date: ${checkOut}
Number of Nights: ${stayNights}
Adults: ${adults}
Children: ${children}
Number of Rooms: ${rooms}
Room Preference: ${roomPreference}

Special Requests:
${specialRequests || "None"}

Submission Timestamp: ${submissionTimestamp}

---
This booking request was submitted via the Hotel Excella website.
Please follow up with the guest promptly.
    `.trim()

    // Format confirmation email for guest
    const guestEmailSubject = "Booking Request Received - Hotel Excella Vizag"
    const guestEmailBody = `
Dear ${guestName},

Thank you for your booking request at Hotel Excella Vizag!

Your Request Details:
--------------------
Check-in: ${checkIn}
Check-out: ${checkOut}
Nights: ${stayNights}
Room: ${roomPreference}
Guests: ${adults} Adults, ${children} Children
Rooms: ${rooms}
Submitted At: ${submissionTimestamp}

Our team will contact you shortly to confirm availability and complete your booking.

For immediate assistance, please contact us:
Phone: +91 9985908131
WhatsApp: +91 9985908131
Email: sanvigroupofhotels@gmail.com

We look forward to hosting you!

Warm regards,
Hotel Excella Team
Visakhapatnam
    `.trim()

    // Send emails using Resend or fallback to logging
    const resendApiKey = process.env.RESEND_API_KEY
    const recipientEmail = process.env.HOTEL_INBOX_EMAIL || "sanvigroupofhotels@gmail.com"
    const fromEmail = process.env.RESEND_FROM_EMAIL || "Hotel Excella <onboarding@resend.dev>"

    const supabaseUrl = process.env.SUPABASE_URL
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const supabaseCustomerTable = process.env.SUPABASE_CUSTOMER_TABLE || "customer"

    if (supabaseUrl && supabaseServiceRoleKey) {
      const customerPayload = {
        name: guestName,
        mobile,
        email,
        check_in: checkIn,
        check_out: checkOut,
        stay_nights: stayNights,
        adults,
        children,
        rooms,
        room_preference: roomPreference,
        special_requests: specialRequests || null,
        inquiry_source: "website_prebook",
        submitted_at: submissionTimestamp,
      }

      const customerResponse = await fetch(
        `${supabaseUrl}/rest/v1/${supabaseCustomerTable}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: supabaseServiceRoleKey,
            Authorization: `Bearer ${supabaseServiceRoleKey}`,
            Prefer: "return=minimal",
          },
          body: JSON.stringify(customerPayload),
        }
      )

      if (!customerResponse.ok) {
        const errorText = await customerResponse.text()
        console.error("Failed to create customer record in Supabase:", errorText)
      }
    } else {
      console.warn(
        "Supabase env vars are missing (SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY); skipping customer record creation."
      )
    }

    if (resendApiKey) {
      // Send to hotel
      const hotelEmailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipientEmail],
          subject: hotelEmailSubject,
          text: hotelEmailBody,
        }),
      })

      if (!hotelEmailResponse.ok) {
        const errorText = await hotelEmailResponse.text()
        console.error("Failed to send booking request email via Resend:", errorText)
      }

      // Send confirmation to guest
      if (email) {
        const guestEmailResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [email],
            subject: guestEmailSubject,
            text: guestEmailBody,
          }),
        })

        if (!guestEmailResponse.ok) {
          const errorText = await guestEmailResponse.text()
          console.error("Failed to send guest confirmation email via Resend:", errorText)
        }
      }
    } else {
      // Log for development
      console.log("Booking Request Received:")
      console.log(hotelEmailBody)
      console.log("\nGuest Confirmation:")
      console.log(guestEmailBody)
    }

    // Forward enquiry to Hotel Excella PMS so Reception gets an instant notification & CRM lead
    const pmsEnquiryUrl =
      process.env.PMS_ENQUIRY_URL || "https://ops.hotelexcella.in/api/public/website-enquiry"
    const pmsPayload = {
      guest_name: String(guestName || "").trim(),
      phone: String(mobile || "").trim(),
      email: typeof email === "string" ? email.trim() : "",
      check_in: /^\d{4}-\d{2}-\d{2}$/.test(String(checkIn || "")) ? String(checkIn) : undefined,
      check_out: /^\d{4}-\d{2}-\d{2}$/.test(String(checkOut || "")) ? String(checkOut) : undefined,
      adults: Number.isFinite(Number(adults)) ? Math.max(0, Math.min(60, Number(adults))) : 2,
      children: Number.isFinite(Number(children)) ? Math.max(0, Math.min(40, Number(children))) : 0,
      rooms: Number.isFinite(Number(rooms)) ? Math.max(1, Math.min(20, Number(rooms))) : 1,
      room_type_name: typeof roomPreference === "string" ? roomPreference.trim() : undefined,
      notes: `[Website Enquiry · hotelexcella.in] ${specialRequests ? String(specialRequests).trim() : "Submitted via Enquire button"}`,
      source_channel: "Website",
      property_id: "hotel-excella",
      ...(cleanAttribution ? { attribution: cleanAttribution } : {}),
    }
    const pmsHeaders: Record<string, string> = { "Content-Type": "application/json" }
    if (process.env.PMS_WEBSITE_API_KEY) {
      pmsHeaders["x-website-order-key"] = process.env.PMS_WEBSITE_API_KEY
    }
    const pmsNotifyPromise = fetch(pmsEnquiryUrl, {
      method: "POST",
      headers: pmsHeaders,
      body: JSON.stringify(pmsPayload),
      signal: AbortSignal.timeout(5000),
    })
      .then(async (res) => {
        if (!res.ok) {
          console.error("Failed to forward website enquiry to PMS:", res.status, await res.text())
        }
      })
      .catch((err) => {
        console.error("PMS website enquiry bridge error:", err)
      })

    await pmsNotifyPromise

    return NextResponse.json({ 
      success: true, 
      message: "Booking request submitted successfully",
      redirectUrl: buildTrackedBookingUrl("https://book.hotelexcella.in", cleanAttribution)
    })
  } catch (error) {
    console.error("Error processing booking request:", error)
    return NextResponse.json(
      { success: false, message: "Failed to submit booking request" },
      { status: 500 }
    )
  }
}
