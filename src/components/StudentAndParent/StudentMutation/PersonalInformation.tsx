"use client";
import { FieldError } from "@/components/FormField/FieldError";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn, getYearDifference } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../ui/select";
import { Country, StudentInputValues } from "../types";
import { SearchableSelect } from "../SearchableSelect";
import { FormikProps } from "formik";
import { findCountryByName, getCountries } from "@/app/actions/country";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { GenderValues } from "../constants";

const MIN_USUAL_AGE = 1;
const MAX_USUAL_AGE = 30;
const isUnlikelyAge = (dateOfBirth?: Date) => {
  if (!dateOfBirth || isNaN(dateOfBirth.getTime())) return false;
  const age = getYearDifference(dateOfBirth);
  return age < MIN_USUAL_AGE || age > MAX_USUAL_AGE;
};

export const PersonalInformation = ({
  date,
  setDate,
  formik,
}: {
  date: Date | undefined;
  setDate: React.Dispatch<React.SetStateAction<Date | undefined>>;
  formik: FormikProps<StudentInputValues>;
}) => {
  const { handleBlur, handleChange, errors, touched, values, setFieldValue } = formik;
  const [countries, setCountries] = useState<Country[]>([]);
  const [availableStates, setAvailableStates] = useState<string[]>([]);
  const [dobOpen, setDobOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const countryList = await getCountries();
      setCountries(countryList);
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (countries.length > 0 && values.nationality) {
      const selectedCountry = findCountryByName(countries, values.nationality);
      if (selectedCountry) {
        setAvailableStates(selectedCountry.states || []);
      } else {
        setAvailableStates([]);
      }
    } else {
      setAvailableStates([]);
    }
  }, [countries, values.nationality]);

  return (
    <div className="border-border-default space-y-6 border-b py-6">
      <h2 className="text-lg font-semibold">Personal Information</h2>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-5">
        <div className="space-y-2">
          <Label htmlFor="firstName" className="text-text-default text-sm font-medium">
            First Name <small className="text-text-destructive text-xs">*</small>
          </Label>
          <Input
            id="firstName"
            onChange={handleChange}
            autoFocus
            placeholder="Input First Name"
            onBlur={handleBlur}
            value={values.firstName}
            type="text"
            className={cn(
              "text-text-muted bg-bg-input-soft! border-none text-sm font-normal",
              errors.firstName && touched.firstName && "border-border-destructive border",
            )}
          />
          {touched.firstName && errors.firstName && (
            <p data-field-error className="text-text-destructive text-xs font-light">
              {errors.firstName}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="lastName" className="text-text-default text-sm font-medium">
            Last Name<small className="text-text-destructive text-xs">*</small>
          </Label>
          <Input
            id="lastName"
            onChange={handleChange}
            placeholder="Input Last Name"
            onBlur={handleBlur}
            value={values.lastName}
            type="text"
            className={cn(
              "text-text-muted bg-bg-input-soft! border-none text-sm font-normal",
              errors.lastName && touched.lastName && "border-border-destructive border",
            )}
          />
          {touched.lastName && errors.lastName && (
            <p data-field-error className="text-text-destructive text-xs font-light">
              {errors.lastName}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="middleName" className="text-text-default text-sm font-medium">
            Middle Name
          </Label>
          <Input
            id="middleName"
            onChange={handleChange}
            placeholder="Input Middle Name"
            onBlur={handleBlur}
            value={values.middleName}
            type="text"
            className={cn(
              "text-text-muted bg-bg-input-soft! border-none text-sm font-normal",
              errors.middleName && touched.middleName && "border-text-error/50 border",
            )}
          />
          {touched.middleName && errors.middleName && (
            <p data-field-error className="text-text-destructive text-xs font-light">
              {errors.middleName}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="gender" className="text-text-default text-sm font-medium">
            Gender<small className="text-text-destructive text-xs">*</small>
          </Label>
          <Select
            value={values.gender}
            onValueChange={gender => {
              formik.setFieldValue("gender", gender);
            }}
          >
            <SelectTrigger className="text-text-muted bg-bg-input-soft! w-full border-none text-sm font-normal">
              <SelectValue placeholder="Select Gender" />
            </SelectTrigger>
            <SelectContent className="bg-bg-card border-none">
              {GenderValues.map(gender => (
                <SelectItem key={gender.value} className="text-text-default" value={gender.value}>
                  {gender.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError formik={formik} name="gender" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="dob" className="text-text-default text-sm font-medium">
            Date of Birth <small className="text-text-destructive text-xs">*</small>
          </Label>
          <Popover open={dobOpen} onOpenChange={setDobOpen}>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "text-text-muted bg-bg-input-soft! focus-visible:border-border-default! hover:bg-bg-input-soft! w-full border-none text-sm font-normal shadow-none focus-visible:border!",
                )}
              >
                {date ? format(date, "PPP") : <span>dd / mm / yy</span>}
                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="bg-bg-card! p-0!" align="start">
              <Calendar
                disabled={{
                  after: new Date(),
                }}
                mode="single"
                required
                selected={date}
                onSelect={date => {
                  setDate(date);
                  formik.setFieldValue("dateOfBirth", date);
                  setDobOpen(false);
                }}
                captionLayout="dropdown"
                className="bg-bg-card w-full border-none"
              />
            </PopoverContent>
          </Popover>
          {/* A hint, not an error: a school can still admit a very young or an older student. */}
          {isUnlikelyAge(date) && (
            <p className="text-bg-basic-orange-strong text-xs font-light">
              This makes the student {getYearDifference(date!)} years old. Check that the date is right.
            </p>
          )}
          <FieldError formik={formik} name="dateOfBirth" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="medicalInformation" className="text-text-default text-sm font-medium">
            Medical Information
          </Label>
          <Input
            id="medicalInformation"
            onChange={handleChange}
            autoFocus
            placeholder="Input Any Medical Information"
            onBlur={handleBlur}
            value={values.medicalInformation}
            type="text"
            className={cn(
              "text-text-muted bg-bg-input-soft! border-none text-sm font-normal",
              errors.medicalInformation && touched.medicalInformation && "border-border-destructive border",
            )}
          />
          {touched.medicalInformation && errors.medicalInformation && (
            <p data-field-error className="text-text-destructive text-xs font-light">
              {errors.medicalInformation}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="nationality" className="text-text-default text-sm font-medium">
            Nationality <small className="text-text-destructive text-xs">*</small>
          </Label>
          {countries && countries.length > 0 ? (
            <SearchableSelect
              options={countries.map(country => ({
                label: country.name,
                value: country.name,
                flag: country.flag,
              }))}
              value={values.nationality}
              onValueChange={country => {
                setFieldValue("nationality", country);
                setFieldValue("stateOfOrigin", ""); // Reset state if country changes
              }}
              placeholder="Select Nationality"
              searchPlaceholder="Search country..."
            />
          ) : (
            <Skeleton className="bg-bg-input-soft h-9 w-full" />
          )}
          <FieldError formik={formik} name="nationality" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="stateOfOrigin" className="text-text-default text-sm font-medium">
            State of Origin <small className="text-text-destructive text-xs">*</small>
          </Label>
          {countries.length > 0 && !!values.nationality && availableStates.length === 0 ? (
            // Some countries have no list of states, and the field is required.
            <Input
              id="stateOfOrigin"
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Input State of Origin"
              value={values.stateOfOrigin ?? ""}
              type="text"
              className="text-text-muted bg-bg-input-soft! border-none text-sm font-normal"
            />
          ) : (
            <Select
              disabled={!values.nationality}
              value={values.stateOfOrigin}
              onValueChange={value => {
                setFieldValue("stateOfOrigin", value);
              }}
            >
              <SelectTrigger className="text-text-muted bg-bg-input-soft! w-full border-none text-sm font-normal">
                <SelectValue placeholder="Select State of Origin" />
              </SelectTrigger>
              <SelectContent className="bg-bg-card border-none">
                {availableStates.length === 0 && values.nationality ? (
                  <div className="flex items-center justify-center p-2">
                    <span className="text-text-muted text-xs">No states available</span>
                  </div>
                ) : (
                  availableStates.map(stateName => (
                    <SelectItem key={stateName} className="text-text-default" value={stateName}>
                      {stateName}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          )}
          <FieldError formik={formik} name="stateOfOrigin" />
        </div>
      </div>
    </div>
  );
};
