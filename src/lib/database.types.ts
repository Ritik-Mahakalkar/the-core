
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// Added created_by to bookings Row/Insert/Update
export interface Database {
  public: {
    Tables: {
      bookings: {
        Row: {
          id: string
          room_id: string
          guest_name: string
          guest_email: string | null
          guest_phone: string
          guest_whatsapp: string
          check_in: string
          check_out: string
          total_amount: number
          advance_amount: number
          balance_amount: number
          status: string
          notes: string | null
          special_requests: string | null
          created_at: string
          pax_count: number
          extra_beds: number
          food_preference: string
          created_by: string | null
        }
        Insert: {
          id?: string
          room_id: string
          guest_name: string
          guest_email?: string | null
          guest_phone: string
          guest_whatsapp: string
          check_in: string
          check_out: string
          total_amount: number
          advance_amount: number
          balance_amount: number
          status: string
          notes?: string | null
          special_requests?: string | null
          created_at?: string
          pax_count: number
          extra_beds: number
          food_preference: string
          created_by?: string | null
        }
        Update: {
          id?: string
          room_id?: string
          guest_name?: string
          guest_email?: string | null
          guest_phone?: string
          guest_whatsapp?: string
          check_in?: string
          check_out?: string
          total_amount?: number
          advance_amount?: number
          balance_amount?: number
          status?: string
          notes?: string | null
          special_requests?: string | null
          created_at?: string
          pax_count?: number
          extra_beds?: number
          food_preference?: string
          created_by?: string | null
        }
      }
      payments: {
        Row: {
          id: string
          booking_id: string
          amount: number
          payment_date: string
          payment_method: string
          transaction_id: string | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          booking_id: string
          amount: number
          payment_date: string
          payment_method: string
          transaction_id?: string | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          booking_id?: string
          amount?: number
          payment_date?: string
          payment_method?: string
          transaction_id?: string | null
          notes?: string | null
          created_at?: string
        }
      }
      rooms: {
        Row: {
          id: string
          name: string
          type: string
          capacity: number
          base_price: number
          description: string
          amenities: Json
          features: Json
          images: Json
          status: string
          max_extra_beds: number
        }
        Insert: {
          id?: string
          name: string
          type: string
          capacity: number
          base_price: number
          description: string
          amenities: Json
          features: Json
          images: Json
          status: string
          max_extra_beds: number
        }
        Update: {
          id?: string
          name?: string
          type?: string
          capacity?: number
          base_price?: number
          description?: string
          amenities?: Json
          features?: Json
          images?: Json
          status?: string
          max_extra_beds?: number
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

