"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { CheckCircle2, ShoppingBag } from "lucide-react";
import { useAppStore } from "@/providers/StoreProvider";
import { createOrder } from "@/actions/finance/order.actions";
import { getAuthenticatedUser } from "@/actions/workspace/user.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";

const checkoutSchema = z.object({
  phone: z.string().min(3, "validation.required"),
  street: z.string().min(1, "validation.required"),
  building_number: z.string().optional(),
  district: z.string().optional(),
  city: z.string().min(1, "validation.required"),
  postal_code: z.string().optional(),
  country: z.string().min(1, "validation.required"),
  notes: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const t = useTranslations();
  const locale = useLocale();

  const cart = useAppStore((state) => state.cart);
  const clearCart = useAppStore((state) => state.clearCart);
  const setUserStore = useAppStore((state) => state.setUser);

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [orderNumber, setOrderNumber] = React.useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = React.useState<boolean | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
  });

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.unit_price * item.quantity,
    0,
  );

  React.useEffect(() => {
    let active = true;

    getAuthenticatedUser().then((result) => {
      if (!active) return;
      if (result.success) {
        setUserStore(result.data);
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
        window.location.href = `${process.env.NEXT_PUBLIC_AUTH_URL}/${locale}/login?redirect=${encodeURIComponent(`/${locale}/checkout`)}`;
      }
    });

    return () => {
      active = false;
    };
  }, [locale, setUserStore]);

  const onSubmit = async (values: CheckoutFormValues) => {
    setIsSubmitting(true);
    const result = await createOrder({
      ...values,
      items: cart.map((item) => ({ item_id: item.item_id, quantity: item.quantity })),
    });
    setIsSubmitting(false);

    if (result.success) {
      setOrderNumber(result.data.data.order_number);
      clearCart();
    } else {
      toast.error(result.error);
    }
  };

  if (isAuthenticated !== true) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }

  if (orderNumber) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 gap-4">
        <CheckCircle2 className="h-16 w-16 text-primary" />
        <h1 className="text-2xl font-bold">
          {t("shop.order_placed", { defaultValue: "Order placed successfully" })}
        </h1>
        <p className="text-muted-foreground">
          {t("shop.order_number", { defaultValue: "Order number" })}: {orderNumber}
        </p>
        <p className="text-sm text-muted-foreground max-w-md">
          {t("shop.cod_notice", {
            defaultValue: "Pay in cash when your order is delivered.",
          })}
        </p>
        <Button>
          <a href={`/${locale}`}>{t("shop.back_home", { defaultValue: "Back to home" })}</a>
        </Button>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 gap-4">
        <ShoppingBag className="h-16 w-16 text-muted-foreground" />
        <h1 className="text-2xl font-bold">
          {t("shop.cart_empty", { defaultValue: "Your cart is empty" })}
        </h1>
        <Button variant="outline">
          <a href={`/${locale}/products`}>
            {t("shop.view_all_products", { defaultValue: "View all products" })}
          </a>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-background py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-10">
        <div>
          <h1 className="text-2xl font-bold mb-6">
            {t("shop.checkout", { defaultValue: "Checkout" })}
          </h1>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
              <Field>
                <Label>{t("attributes.phone", { defaultValue: "Phone Number" })}</Label>
                <Input {...register("phone")} />
                {errors.phone && (
                  <FieldError>{t(errors.phone.message as string, { defaultValue: "Required" })}</FieldError>
                )}
              </Field>

              <Field>
                <Label>{t("shop.street", { defaultValue: "Street" })}</Label>
                <Input {...register("street")} />
                {errors.street && (
                  <FieldError>{t(errors.street.message as string, { defaultValue: "Required" })}</FieldError>
                )}
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field>
                  <Label>{t("shop.building_number", { defaultValue: "Building Number" })}</Label>
                  <Input {...register("building_number")} />
                </Field>
                <Field>
                  <Label>{t("shop.district", { defaultValue: "District" })}</Label>
                  <Input {...register("district")} />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field>
                  <Label>{t("shop.city", { defaultValue: "City" })}</Label>
                  <Input {...register("city")} />
                  {errors.city && (
                    <FieldError>{t(errors.city.message as string, { defaultValue: "Required" })}</FieldError>
                  )}
                </Field>
                <Field>
                  <Label>{t("shop.postal_code", { defaultValue: "Postal Code" })}</Label>
                  <Input {...register("postal_code")} />
                </Field>
              </div>

              <Field>
                <Label>{t("attributes.country", { defaultValue: "Country" })}</Label>
                <Input {...register("country")} />
                {errors.country && (
                  <FieldError>{t(errors.country.message as string, { defaultValue: "Required" })}</FieldError>
                )}
              </Field>

              <Field>
                <Label>{t("attributes.notes", { defaultValue: "Notes" })}</Label>
                <Textarea {...register("notes")} />
              </Field>
            </FieldGroup>

            <Button type="submit" className="w-full mt-6" disabled={isSubmitting}>
              {isSubmitting && <Spinner className="me-2" />}
              {t("shop.place_order_cod", { defaultValue: "Place order (Cash on Delivery)" })}
            </Button>
          </form>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold">
            {t("shop.order_summary", { defaultValue: "Order summary" })}
          </h2>
          <div className="space-y-3 border rounded-lg p-4">
            {cart.map((item) => (
              <div key={item.item_id} className="flex justify-between text-sm">
                <span>
                  {item.name} <span className="text-muted-foreground">x{item.quantity}</span>
                </span>
                <span>
                  {(item.unit_price * item.quantity).toLocaleString(locale, {
                    style: "currency",
                    currency: "SAR",
                  })}
                </span>
              </div>
            ))}
            <div className="border-t pt-3 flex justify-between font-semibold">
              <span>{t("shop.subtotal", { defaultValue: "Subtotal" })}</span>
              <span>
                {totalPrice.toLocaleString(locale, {
                  style: "currency",
                  currency: "SAR",
                })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
