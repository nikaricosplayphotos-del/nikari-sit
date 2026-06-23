"use client";



import { startTransition, useCallback, useEffect, useState } from "react";

import { AnimatePresence, motion } from "framer-motion";

import { LightboxImageArea } from "@/components/gallery/LightboxImageArea";

import { LightboxMobileSheet } from "@/components/gallery/LightboxMobileSheet";

import { PhotoInfoPanel } from "@/components/gallery/PhotoInfoPanel";

import { PhotoViewTracker } from "@/components/gallery/PhotoViewTracker";

import { cosplayerToSlug, normalizeCosplayerInput } from "@/lib/photos/cosplayer";

import { getPhotoFullUrl, getPhotoPreviewUrl } from "@/lib/photos/urls";

import { prefetchCosplayerPanelData } from "@/hooks/useCosplayerPanelData";

import { useLightbox } from "@/contexts/LightboxContext";



export function Lightbox() {

  const { isOpen, currentPhoto, photos, currentIndex, close, goNext, goPrevious } = useLightbox();

  const [isReady, setIsReady] = useState(false);

  const [sheetExpanded, setSheetExpanded] = useState(false);



  useEffect(() => {
    setIsReady(false);
    setSheetExpanded(false);
  }, [currentPhoto?.id]);

  useEffect(() => {
    if (!isOpen) {
      setSheetExpanded(false);
    }
  }, [isOpen]);



  useEffect(() => {

    if (!isOpen || !currentPhoto) {

      return;

    }



    const cosplayerSlug = cosplayerToSlug(normalizeCosplayerInput(currentPhoto.cosplayer));



    if (cosplayerSlug) {

      prefetchCosplayerPanelData(cosplayerSlug);

    }

  }, [currentPhoto?.cosplayer, currentPhoto?.id, isOpen]);



  useEffect(() => {

    if (!isOpen) {

      return;

    }



    function handleKeyDown(event: KeyboardEvent) {

      if (event.key === "Escape") {

        close();

      }



      if (event.key === "ArrowRight") {

        goNext();

      }



      if (event.key === "ArrowLeft") {

        goPrevious();

      }

    }



    window.addEventListener("keydown", handleKeyDown);

    document.body.style.overflow = "hidden";



    return () => {

      window.removeEventListener("keydown", handleKeyDown);

      document.body.style.overflow = "";

    };

  }, [close, goNext, goPrevious, isOpen]);



  useEffect(() => {

    if (!isOpen || !photos.length) {

      return;

    }



    const preload = (index: number) => {

      const photo = photos[index];



      if (!photo) {

        return;

      }



      const src = getPhotoPreviewUrl(photo) || getPhotoFullUrl(photo);



      if (!src) {

        return;

      }



      const image = new window.Image();

      image.src = src;

    };



    preload((currentIndex + 1) % photos.length);

    preload((currentIndex - 1 + photos.length) % photos.length);

  }, [currentIndex, isOpen, photos]);



  const handlePhotoReady = useCallback(() => {

    setIsReady(true);

  }, []);



  const toggleSheet = useCallback(() => {

    startTransition(() => {

      setSheetExpanded((current) => !current);

    });

  }, []);



  return (

    <AnimatePresence>

      {isOpen && currentPhoto ? (

        <motion.div

          key="lightbox-root"

          initial={{ opacity: 0 }}

          animate={{ opacity: 1 }}

          exit={{ opacity: 0 }}

          className="fixed inset-0 z-[90] bg-overlay-scrim/96 backdrop-blur-md"

        >

          <PhotoViewTracker photoId={currentPhoto.id} />

          <div className="relative h-[100dvh] overflow-hidden lg:flex lg:h-full lg:flex-row">

            <div className="relative flex h-full min-h-0 flex-1 flex-col">

              <LightboxImageArea

                photo={currentPhoto}

                currentIndex={currentIndex}

                totalPhotos={photos.length}

                isReady={isReady}

                onReady={handlePhotoReady}

                onClose={() => close()}

                onNext={goNext}

                onPrevious={goPrevious}

              />

            </div>



            <motion.div

              initial={{ opacity: 0, x: 28 }}

              animate={{ opacity: 1, x: 0 }}

              transition={{ duration: 0.38, ease: "easeOut", delay: 0.08 }}

              className="hidden w-full max-w-md lg:block"

            >

              <PhotoInfoPanel photo={currentPhoto} onClose={close} layout="side" />

            </motion.div>



            <LightboxMobileSheet

              photo={currentPhoto}

              expanded={sheetExpanded}

              onToggle={toggleSheet}

              onClose={close}

            />

          </div>

        </motion.div>

      ) : null}

    </AnimatePresence>

  );

}

