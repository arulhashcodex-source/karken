import React, { useState, useEffect } from "react";
import { TypingText } from "@/components/animate-ui/primitives/texts/typing";
import { Card } from "@/components/ui/card";
import { Zoom } from "@/components/animate-ui/primitives/effects/zoom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { LiquidButton } from "@/components/animate-ui/components/buttons/liquid";
import Cropper from "react-easy-crop";
import { getCroppedImg } from "@/lib/cropImage";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/animate-ui/components/radix/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Loader from "../utils/loader.jsx";
import { useQuery } from "@tanstack/react-query";
import { getUserProfile } from "@/serviceApi/RegisterApi.jsx";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  updateUserProfile,
  updateProfileImage,
} from "@/serviceApi/RegisterApi";
import { toast } from "sonner";
import { set } from "zod";
import { updateProfile } from "../components/validators/authValidatos.js";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useProfile } from "@/context/profileContext.jsx";
import ImageWithFallback from "@/components/FallbackImage/ImageWithFallback.jsx";

export default function Profile() {
  const [avatar, setAvatar] = useState(null);
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [showCropper, setShowCropper] = useState(false);
  const [openeditprf, setOpeneditprf] = useState(false);
  const [originalAvatar, setOriginalAvatar] = useState(null);

  // const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();
  const { profile, isLoading, error } = useProfile();

  const {
    register,
    handleSubmit,
    trigger,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(updateProfile),
    mode: "onChange",
  });

  const updateProfileMutation = useMutation({
    mutationFn: updateUserProfile,

    onSuccess: (res) => {
      const updatedUser = res?.data?.result;
      if (!updatedUser) return;

      queryClient.setQueryData(["user-profile"], (old) => {
        if (!old) return old;

        return {
          ...old,
          data: {
            ...old.data,
            result: updatedUser,
          },
        };
      });

      toast.success("Profile updated successfully!");
      setOpeneditprf(false);
      // Reset form with new values
      reset(updatedUser);
    },

    onError: (err) => {
      const errMessage = err.response?.data?.message;
      toast.error(errMessage);
      console.error("Profile update failed:", errMessage);
    },
  });

  // Mutation for profile image upload
  const updateImageMutation = useMutation({
    mutationFn: updateProfileImage,
    onSuccess: (res) => {
      const updatedUser = res?.data?.result;
      if (!updatedUser) return;

      // Update the cache with the new avatar
      queryClient.setQueryData(["user-profile"], (old) => {
        if (!old) return old;

        return {
          ...old,
          data: {
            ...old.data,
            result: updatedUser,
          },
        };
      });

      // Also update the local avatar state to show immediately
      setAvatar(updatedUser.image);
      toast.success("Profile image updated successfully!");
    },
    onError: (err) => {
      console.error("Image upload failed:", err);
      toast.error("Failed to upload profile image");
    },
  });

  const [editProfile, setEditProfile] = useState({
    name: "",
    username: "",
    email: "",
    phone: "",
    country: "-",
    telegramId: "-",
    telegramUsername: "-",
  });

  useEffect(() => {
    if (!profile) return;

    const profileData = {
      name: profile.name ?? "",
      username: profile.username ?? "",
      email: profile.email ?? "",
      phone: profile.phone ?? "",
      country: profile.country ?? "",
      telegramId: profile.telegramId ?? "",
      telegramUsername: profile.telegramUsername ?? "--",
    };

    setEditProfile(profileData);

    // reset react-hook-form
    reset(profileData);

    // set avatar
    if (profile.image) {
      setAvatar(profile.image);
    }
  }, [profile, reset]);

  if (isLoading) return <Loader />;
  if (error) return <p>Error loading profile</p>;
  if (!profile) return null;

  // if (isLoading) {
  //   return (
  //     <div
  //       className="fixed inset-0 z-[9999] flex items-center justify-center
  //     bg-background/60 backdrop-blur-md"
  //     >
  //       <Loader />
  //     </div>
  //   );
  // }

  // dumy profile data

  // const [profile, setProfile] = useState({
  //   name: "Suresh Raina",
  //   email: "sonu@gmail.com",
  //   phone: "6381149476",
  //   country: "India",
  //   telegramId: "@sonu",
  //   telegramUsername: "sonu03",
  // });

  const MAX_IMAGE_SIZE = 5 * 1024 * 1024; 
  const handleImageChange = (e) => {
  const file = e.target.files[0];
  if (!file) return;

  if (file.size > MAX_IMAGE_SIZE) {
    toast.error("Image size must be less than 5MB");
    e.target.value = ""; // reset input
    return;
  }

  if (!file.type.startsWith("image/")) {
    toast.error("Only image files are allowed");
    e.target.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    setImageSrc(reader.result);
    setShowCropper(true);
  };
  reader.readAsDataURL(file);
};


  const onCropComplete = (_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  };


  
 const handleCropDone = async () => {
  try {
    const croppedImageBlobUrl = await getCroppedImg(
      imageSrc,
      croppedAreaPixels
    );

    const response = await fetch(croppedImageBlobUrl);
    const blob = await response.blob();

    if (blob.size > MAX_IMAGE_SIZE) {
      toast.error(" Image size should be less than 5MB");
      return;
    }

    const file = new File([blob], `avatar-${Date.now()}.jpg`, {
      type: "image/jpeg",
    });

    updateImageMutation.mutate(file);

    setAvatar(croppedImageBlobUrl);
    setShowCropper(false);
  } catch (error) {
    console.error("Error processing image:", error);
    toast.error("Failed to process image");
  }
};



  const handleCancel = () => {
    if (!profile) return;

    reset({
      name: profile.name ?? "",
      username: profile.username ?? "",
      email: profile.email ?? "",
      phone: profile.phone ?? "",
      country: profile.country ?? "",
      telegramId: profile.telegramId ?? "",
      telegramUsername: profile.telegramUsername ?? "",
    });

    if (profile.image) setAvatar(profile.image);

    updateProfileMutation.reset(); // clear mutation state
    setOpeneditprf(false); // close modal
  };
  const handleCancelCrop = () => {
    if (updateImageMutation.isPending) return;
    // console.log(originalAvatar)
    // setAvatar(originalAvatar);
    console.log("kudsfiusdgfui", imageSrc);
    setImageSrc(null);
    setCroppedAreaPixels(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setShowCropper(false);
  };

  return (
    <div className="p-4 h-100vh flex-1 flex flex-col">
      {/* {isLoading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center
                  bg-background/60 backdrop-blur-md
                  pointer-events-none  animate-in fade-in duration-300">
                    <Loader />
                </div>
            )} */}

      <div className="mt-5   pb-2">
        <TypingText text="Profile" className="text-3xl font-bold " />
        <div className="text-muted-foreground mt-5 mb-5">
          {" "}
          view all your profile details here
        </div>
      </div>
      <div className="border-b border-dashed border-[var(--ring)]" />

      <div className="flex flex-1 justify-center items-start">
        <div className="grid grid-cols-12 gap-4 mt-5 w-full ">
          <div className="col-span-12 md:col-span-6 lg:col-span-5 ">
            <Zoom delay={200} initialScale={0.3} className="w-full  ">
              <Card className="p-4 h-[50vh]">
                <div className="flex flex-col items-center gap-4 h-full w-full justify-center">
                  <div className="text-3xl font-bold text-foreground ">
                    {profile?.username}
                  </div>
                  <div className="flex-shrink-0">
                    <div className="relative">
                      <input
                        type="file"
                        id="avatarUpload"
                        style={{ display: "none" }}
                        onChange={handleImageChange}
                        accept="image/*"
                      />
                      {/* <p className="text-xs text-muted-foreground mt-1">
                        Max size: 5MB 
                      </p> */}
                      <div className="cursor-pointer">
                        {/* <Avatar className="h-32 w-32 sm:h-65 sm:w-65 ring-5 ring-[var(--primary)]">
                          <AvatarImage src={avatar} alt="User Avatar" />
                        </Avatar> */}
                        <ImageWithFallback
                          src={avatar}
                          fallbackSrc="/images/profile.jpg"
                          alt="User Avatar"
                          size={200}
                          className="h-32 w-32 sm:h-65 sm:w-65 ring-5 ring-[var(--primary)]"
                        />

                      </div>
                      <div
                        className="absolute bottom-0 right-0 sm:bottom-2 sm:right-3 bg-[var(--primary)] text-[var(--primary-foreground)] p-2 rounded-full shadow-lg cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() =>
                          document.getElementById("avatarUpload").click()
                        }
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 4v16m8-8H4"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* <div className="flex w-full flex-wrap lg:flex-nowrap justify-center gap-3">
                                <div className="space-y-1 w-full">
                                    <p className="text-xs sm:text-sm font-medium text-[var(--muted-foreground)] uppercase tracking-wide">Google Status</p>
                                    <div
                                        className="space-y-3"
                                    >
                                        <LiquidButton
                                            type="button"
                                            // onClick={handleGoogleLogin}
                                            className=" relative flex h-12 w-full items-center justify-center space-x-3 "
                                        >
                                            <span>Continue with Google</span>
                                        </LiquidButton>

                                    </div>


                                </div>

                                <div className="space-y-1 w-full">
                                    <p className="text-xs sm:text-sm font-medium text-[var(--muted-foreground)] uppercase tracking-wide">Telegram</p>
                                    <div
                                        className="space-y-3"
                                    >
                                        <LiquidButton
                                            type="button"
                                            className="relative p-3 flex h-12 w-full items-center justify-center space-x-3 "
                                        >
                                            <span>Continue with Telegram</span>
                                        </LiquidButton>

                                    </div>



                                </div>
                            </div> */}
                </div>
              </Card>
            </Zoom>
          </div>
          <div className="col-span-12 md:col-span-6 lg:col-span-7 flex h-full">
            <Zoom delay={400} initialScale={0.3} className="w-full">
              <Card className="p-4 h-full w-full flex flex-col">
                <div className="flex justify-between items-center border-b mb-2">
                  <TypingText
                    duration={50}
                    text="Profile Information"
                    className="text-2xl font-bold mb-3"
                  />
                  <LiquidButton
                    className="mb-2 text-foreground"
                    onClick={() => setOpeneditprf(true)}
                  >
                    {" "}
                    Edit
                  </LiquidButton>
                </div>

                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div className="space-y-1">
                    <p className="text-xs xl:text-lg font-medium text-[var(--muted-foreground)] uppercase tracking-wide">
                      Name
                    </p>
                    <p className="text-base xl:text-2xl font-semibold text-[var(--foreground)] break-all">
                      {profile?.name || "-"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs xl:text-lg font-medium text-[var(--muted-foreground)] uppercase tracking-wide">
                      Username
                    </p>
                    <p className="text-base xl:text-2xl font-semibold text-[var(--foreground)]">
                      {profile?.username || "-"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs xl:text-lg font-medium text-[var(--muted-foreground)] uppercase tracking-wide">
                      Email
                    </p>
                    <p className="text-base xl:text-2xl font-semibold text-[var(--foreground)] break-all">
                      {profile?.email || "-"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs xl:text-lg font-medium text-[var(--muted-foreground)] uppercase tracking-wide">
                      Mobile Number
                    </p>
                    <p className="text-base xl:text-2xl font-semibold text-[var(--foreground)]">
                      {profile?.phone || "-"}
                    </p>
                  </div>

                  {/* <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-[var(--muted-foreground)] uppercase tracking-wide">
                    Country
                  </p>
                  <p className="text-base sm:text-lg font-semibold text-[var(--foreground)]">
                    {profile.country || "-------------"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-[var(--muted-foreground)] uppercase tracking-wide">
                    Telegram Id
                  </p>
                  <p className="text-base sm:text-lg font-semibold text-[var(--foreground)]">
                    {profile.telegramId || "-------------"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-[var(--muted-foreground)] uppercase tracking-wide">
                    Telegram Username
                  </p>
                  <p className="text-base sm:text-lg font-semibold text-[var(--foreground)]">
                    ({profile.telegramUsername || "-------------"})
                  </p>
                </div> */}
                </div>
                {/* <div className="flex w-full flex-wrap md:flex-nowrap justify-center gap-3">
                                <div className="space-y-1 w-full">
                                    <p className="text-xs sm:text-sm font-medium text-[var(--muted-foreground)] uppercase tracking-wide">Google Status</p>
                                    <div
                                        className="space-y-3"
                                    >
                                        <LiquidButton
                                            type="button"
                                            // onClick={handleGoogleLogin}
                                            className=" relative flex h-12 w-full items-center justify-center space-x-3 "
                                        >
                                            <span>Continue with Google</span>
                                        </LiquidButton>

                                    </div>


                                </div>

                                <div className="space-y-1 w-full">
                                    <p className="text-xs sm:text-sm font-medium text-[var(--muted-foreground)] uppercase tracking-wide">Telegram</p>
                                    <div
                                        className="space-y-3"
                                    >
                                        <LiquidButton
                                            type="button"
                                            className="relative p-3 flex h-12 w-full items-center justify-center space-x-3 "
                                        >
                                            <span>Continue with Telegram</span>
                                        </LiquidButton>

                                    </div>



                                </div>
                            </div> */}
              </Card>
            </Zoom>
          </div>
        </div>
      </div>

      <Dialog open={showCropper} onOpenChange={setShowCropper}>
        <DialogContent className="p-4  pointer-events-auto">
          <DialogHeader>
            <DialogTitle>Crop Profile Picture</DialogTitle>
            <DialogDescription>
              Drag and resize your image to fit the avatar
            </DialogDescription>
          </DialogHeader>

          {/* Cropper Area */}
          <div className="relative w-full h-[350px] mt-4 overflow-hidden">
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={1}
              cropShape="round"
              showGrid={false}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          </div>

          {/* Zoom */}
          <input
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={zoom}
            onChange={(e) => setZoom(e.target.value)}
            className="w-full mt-4"
          />

          <DialogFooter className="mt-4 felx justify-between">
            <Button
              variant="outline"
              onClick={handleCancelCrop}
              disabled={updateImageMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCropDone}
              disabled={updateImageMutation.isPending}
            >
              {updateImageMutation.isPending ? "Uploading..." : "Done"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openeditprf} onOpenChange={setOpeneditprf}>
        <DialogContent className="p-4  pointer-events-auto">
          <DialogHeader className="border-b border-b-[var(--muted-foreground)] ">
            <DialogTitle className="mb-2">Edit Profile</DialogTitle>
          </DialogHeader>

          <form
            onSubmit={handleSubmit((data) =>
              updateProfileMutation.mutate(data),
            )}
          >
            <div className="flex flex-col gap-2">
              <div>
                <Label htmlFor="username" className="text-md">
                  Username
                </Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter username"
                  disabled={!!profile?.username}
                  className="w-full mt-2"
                  {...register("username")}
                />
                {errors.username && (
                  <TypingText
                    duration={50}
                    text={errors.username.message}
                    className="text-xs text-red-700 mt-1 italic"
                  />
                )}
              </div>
              <div>
                <Label htmlFor="name" className="text-md">
                  Name
                </Label>
                <Input
                  id="name"
                  type="text"
                  className="w-full mt-2"
                  {...register("name")}
                  onInput={(e) => {
                    e.target.value = e.target.value
                      .replace(/[^a-zA-Z]/g, "")
                      .slice(0, 25);
                  }}
                />
                {errors.name && (
                  <TypingText
                    duration={50}
                    text={errors.name.message}
                    className="text-xs text-red-700 mt-1 italic"
                  />
                )}
              </div>
              <div>
                <Label htmlFor="email" className="text-md">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  className="w-full mt-2"
                  disabled
                  {...register("email")}
                />
                {errors.email && (
                  <TypingText
                    duration={50}
                    text={errors.email.message}
                    className="text-xs text-red-700 mt-1 italic"
                  />
                )}
              </div>
              <div>
                <Label htmlFor="phone" className="text-md">
                  Phone
                </Label>
                <Input
                  id="phone"
                  type="text"
                  placeholder="Enter phone number"
                  inputMode="numeric"
                  maxLength={10}
                  className="w-full mt-2"
                  {...register("phone")}
                  onInput={(e) => {
                    e.target.value = e.target.value.replace(/\D/g, "");
                  }}
                />
                {errors.phone && (
                  <TypingText
                    duration={50}
                    text={errors.phone.message}
                    className="text-xs text-red-700 mt-1 italic"
                  />
                )}
              </div>
              {/* <div>
              <Label htmlFor="Country" className="text-md">
                Country
              </Label>
              <Input
                type="text"
                className="w-full mt-2"
                value={editProfile.country}
                onChange={(e) =>
                  setEditProfile({ ...editProfile, country: e.target.value })
                }
              />
            </div> */}
            </div>

            <DialogFooter className="mt-4 flex justify-between gap-1">
              <Button variant="outline" type="button" onClick={handleCancel}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateProfileMutation.isPending}>
                {updateProfileMutation.isPending ? "Saving..." : "Done"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
