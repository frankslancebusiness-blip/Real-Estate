import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { submitSellerApi } from "@/lib/api";
import { propertyTypeOptions } from "@/lib/enquiry";
import { sellerSchema, type SellerInput } from "@/lib/seller";
import { WhatsAppButton } from "./WhatsAppButton";

const fieldClass =
  "h-12 rounded-none border-input bg-background px-4 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-ring";

function FieldError({ id, message }: { id: string; message: string | undefined }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-xs font-medium text-destructive">
      {message}
    </p>
  );
}

export function SellerForm({ sourcePage }: { sourcePage: string }) {
  const [isPending, setIsPending] = useState(false);
  const [isError, setIsError] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  async function onSubmitValues(values: SellerInput) {
    setIsPending(true);
    setIsError(false);
    try {
      const result = await submitSellerApi(values);
      if (!result.ok) {
        setIsError(true);
        return;
      }
      setIsSuccess(true);
    } catch {
      setIsError(true);
    } finally {
      setIsPending(false);
    }
  }

  const emptyValues: SellerInput = {
    fullName: "",
    phone: "",
    email: "",
    propertyType: "",
    location: "",
    area: "",
    expectedPrice: "",
    message: "",
    sourcePage,
    company: "",
  };

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SellerInput>({
    resolver: zodResolver(sellerSchema),
    defaultValues: emptyValues,
    mode: "onTouched",
  });

  if (isSuccess) {
    return (
      <div role="status" className="flex flex-col items-start bg-card p-8 shadow-elegant sm:p-12">
        <CheckCircle2 className="size-10 text-gold-deep" strokeWidth={1.25} />
        <h3 className="mt-6 text-4xl">Thank you. We have received your property details.</h3>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          An advisor will review the details and get in touch to arrange a valuation and discuss next
          steps.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button
            type="button"
            variant="ink"
            size="xl"
            onClick={() => {
              reset(emptyValues);
              setIsSuccess(false);
              setIsError(false);
            }}
          >
            Send another property
          </Button>
          <WhatsAppButton message="Hello Aurelle Estates, I have a property I would like to sell." />
        </div>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => {
        void onSubmitValues(values);
      })}
      className="bg-card p-6 shadow-elegant sm:p-10"
      aria-label="Sell your property"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="seller-fullName" className="eyebrow text-[0.65rem] text-foreground">
            Full Name <span aria-hidden="true">*</span>
          </Label>
          <Input
            id="seller-fullName"
            autoComplete="name"
            aria-invalid={errors.fullName ? true : undefined}
            aria-describedby={errors.fullName ? "seller-fullName-error" : undefined}
            className={`mt-2 ${fieldClass}`}
            {...register("fullName")}
          />
          <FieldError id="seller-fullName-error" message={errors.fullName?.message} />
        </div>

        <div>
          <Label htmlFor="seller-phone" className="eyebrow text-[0.65rem] text-foreground">
            Phone Number <span aria-hidden="true">*</span>
          </Label>
          <Input
            id="seller-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+91 98450 12345"
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={errors.phone ? "seller-phone-error" : undefined}
            className={`mt-2 ${fieldClass}`}
            {...register("phone")}
          />
          <FieldError id="seller-phone-error" message={errors.phone?.message} />
        </div>

        <div>
          <Label htmlFor="seller-email" className="eyebrow text-[0.65rem] text-foreground">
            Email Address (optional)
          </Label>
          <Input
            id="seller-email"
            type="email"
            autoComplete="email"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "seller-email-error" : undefined}
            className={`mt-2 ${fieldClass}`}
            {...register("email")}
          />
          <FieldError id="seller-email-error" message={errors.email?.message} />
        </div>

        <div>
          <Label htmlFor="seller-location" className="eyebrow text-[0.65rem] text-foreground">
            Property Location <span aria-hidden="true">*</span>
          </Label>
          <Input
            id="seller-location"
            autoComplete="off"
            placeholder="e.g. Jayanagar"
            aria-invalid={errors.location ? true : undefined}
            aria-describedby={errors.location ? "seller-location-error" : undefined}
            className={`mt-2 ${fieldClass}`}
            {...register("location")}
          />
          <FieldError id="seller-location-error" message={errors.location?.message} />
        </div>

        <div>
          <Label htmlFor="seller-area" className="eyebrow text-[0.65rem] text-foreground">
            Size <span aria-hidden="true">*</span>
          </Label>
          <Input
            id="seller-area"
            autoComplete="off"
            placeholder="e.g. 2,400 sq ft"
            aria-invalid={errors.area ? true : undefined}
            aria-describedby={errors.area ? "seller-area-error" : undefined}
            className={`mt-2 ${fieldClass}`}
            {...register("area")}
          />
          <FieldError id="seller-area-error" message={errors.area?.message} />
        </div>

        <div>
          <Label htmlFor="seller-expectedPrice" className="eyebrow text-[0.65rem] text-foreground">
            Expected Price <span aria-hidden="true">*</span>
          </Label>
          <Input
            id="seller-expectedPrice"
            autoComplete="off"
            placeholder="e.g. ₹3.5 Cr"
            aria-invalid={errors.expectedPrice ? true : undefined}
            aria-describedby={errors.expectedPrice ? "seller-expectedPrice-error" : undefined}
            className={`mt-2 ${fieldClass}`}
            {...register("expectedPrice")}
          />
          <FieldError id="seller-expectedPrice-error" message={errors.expectedPrice?.message} />
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor="seller-propertyType" className="eyebrow text-[0.65rem] text-foreground">
            Property Type <span aria-hidden="true">*</span>
          </Label>
          <Controller
            control={control}
            name="propertyType"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  id="seller-propertyType"
                  onBlur={field.onBlur}
                  aria-invalid={errors.propertyType ? true : undefined}
                  aria-describedby={errors.propertyType ? "seller-propertyType-error" : undefined}
                  className={`mt-2 w-full ${fieldClass}`}
                >
                  <SelectValue placeholder="Select a type" />
                </SelectTrigger>
                <SelectContent className="rounded-none">
                  {propertyTypeOptions.map((o) => (
                    <SelectItem key={o} value={o} className="rounded-none">
                      {o}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError id="seller-propertyType-error" message={errors.propertyType?.message} />
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor="seller-message" className="eyebrow text-[0.65rem] text-foreground">
            About the property
          </Label>
          <Textarea
            id="seller-message"
            rows={4}
            placeholder="Bedrooms, age of the building, anything a buyer should know"
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={errors.message ? "seller-message-error" : undefined}
            className="mt-2 rounded-none border-input bg-background px-4 py-3 text-sm shadow-none"
            {...register("message")}
          />
          <FieldError id="seller-message-error" message={errors.message?.message} />
        </div>

        {/* Hidden from people; bots tend to fill it in. */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="seller-company">Company</label>
          <input id="seller-company" tabIndex={-1} autoComplete="off" {...register("company")} />
        </div>
      </div>

      {isError ? (
        <p
          role="alert"
          className="mt-6 flex items-start gap-3 border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          We could not send your property details. Please try again, or message us on WhatsApp.
        </p>
      ) : null}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" variant="ink" size="xl" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="animate-spin" />
              Sending…
            </>
          ) : (
            "Send Property Details"
          )}
        </Button>
        <WhatsAppButton
          message="Hello Aurelle Estates, I have a property I would like to sell."
          label="Or WhatsApp us"
        />
      </div>
      <p className="mt-5 text-xs text-muted-foreground">Fields marked * are required.</p>
    </form>
  );
}
