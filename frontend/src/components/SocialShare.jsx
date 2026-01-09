import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Share2, Download } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { format } from "date-fns";

const SocialShare = ({ moodEntry }) => {
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [shareImage, setShareImage] = useState(null);

  const generateShareImage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, "#fef3c7"); // Orange
    gradient.addColorStop(0.5, "#fce7f3"); // Pink
    gradient.addColorStop(1, "#e9d5ff"); // Purple
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Title
    ctx.fillStyle = "#1f2937";
    ctx.font = "bold 80px Arial";
    ctx.textAlign = "center";
    ctx.fillText("Mood Tracker", canvas.width / 2, 200);

    // Emoji
    ctx.font = "200px Arial";
    ctx.fillText(moodEntry.mood_emoji, canvas.width / 2, 600);

    // Mood label
    ctx.fillStyle = "#4b5563";
    ctx.font = "bold 60px Arial";
    ctx.fillText(moodEntry.mood_type.charAt(0).toUpperCase() + moodEntry.mood_type.slice(1), canvas.width / 2, 750);

    // Date
    ctx.fillStyle = "#6b7280";
    ctx.font = "40px Arial";
    const dateStr = format(new Date(moodEntry.timestamp), "MMMM dd, yyyy");
    ctx.fillText(dateStr, canvas.width / 2, 850);

    // Note if exists
    if (moodEntry.note) {
      ctx.fillStyle = "#374151";
      ctx.font = "36px Arial";
      const maxWidth = canvas.width - 200;
      const words = moodEntry.note.split(" ");
      let line = "";
      let y = 1000;
      
      words.forEach((word) => {
        const testLine = line + word + " ";
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && y < 1600) {
          ctx.fillText(line, canvas.width / 2, y);
          line = word + " ";
          y += 50;
        } else {
          line = testLine;
        }
      });
      ctx.fillText(line, canvas.width / 2, y);
    }

    // Footer
    ctx.fillStyle = "#9ca3af";
    ctx.font = "30px Arial";
    ctx.fillText("Mood Tracker App", canvas.width / 2, canvas.height - 100);

    return canvas.toDataURL("image/png");
  };

  const handleShare = async () => {
    try {
      const imageDataUrl = generateShareImage();
      setShareImage(imageDataUrl);
      setShowShareDialog(true);
    } catch (error) {
      console.error("Error generating share image:", error);
      toast.error("Failed to generate share image");
    }
  };

  const downloadImage = () => {
    if (!shareImage) return;
    
    const link = document.createElement("a");
    link.download = `mood-${format(new Date(moodEntry.timestamp), "yyyy-MM-dd")}.png`;
    link.href = shareImage;
    link.click();
    toast.success("Image downloaded!");
  };

  const shareToSocial = (platform) => {
    if (!shareImage) return;
    
    const text = `I'm feeling ${moodEntry.mood_type} ${moodEntry.mood_emoji} today!`;
    const url = encodeURIComponent(window.location.href);
    
    const shareUrls = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(text + " " + url)}`
    };
    
    if (shareUrls[platform]) {
      window.open(shareUrls[platform], "_blank");
    }
  };

  if (!moodEntry) return null;

  return (
    <>
      <Button
        onClick={handleShare}
        variant="outline"
        size="sm"
        className="border-purple-300 text-purple-700 hover:bg-purple-100"
      >
        <Share2 className="w-4 h-4 mr-2" />
        Share
      </Button>

      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Share Your Mood</DialogTitle>
          </DialogHeader>
          
          {shareImage && (
            <div className="space-y-4">
              <div className="border-2 border-gray-200 rounded-lg overflow-hidden">
                <img src={shareImage} alt="Share" className="w-full" />
              </div>
              
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() => shareToSocial("twitter")}
                  className="flex-1 bg-blue-400 hover:bg-blue-500"
                >
                  Twitter
                </Button>
                <Button
                  onClick={() => shareToSocial("facebook")}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  Facebook
                </Button>
                <Button
                  onClick={() => shareToSocial("whatsapp")}
                  className="flex-1 bg-green-500 hover:bg-green-600"
                >
                  WhatsApp
                </Button>
                <Button
                  onClick={downloadImage}
                  variant="outline"
                  className="w-full"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Image
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SocialShare;

