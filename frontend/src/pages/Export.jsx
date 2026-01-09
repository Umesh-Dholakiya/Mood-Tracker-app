import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileJson, FileSpreadsheet, Trash2, Upload, Cloud, Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { format, parseISO } from "date-fns";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ALL_MOODS = [
  { type: "great", emoji: "😄", label: "Great", color: "#10b981" },
  { type: "good", emoji: "🙂", label: "Good", color: "#3b82f6" },
  { type: "okay", emoji: "😐", label: "Okay", color: "#f59e0b" },
  { type: "bad", emoji: "😔", label: "Bad", color: "#ef4444" },
  { type: "awful", emoji: "😢", label: "Awful", color: "#7f1d1d" },
  { type: "happy", emoji: "😊", label: "Happy", color: "#fbbf24" },
  { type: "sad", emoji: "😢", label: "Sad", color: "#60a5fa" },
  { type: "anxious", emoji: "😰", label: "Anxious", color: "#c084fc" },
  { type: "excited", emoji: "🤩", label: "Excited", color: "#fb923c" },
  { type: "calm", emoji: "😌", label: "Calm", color: "#86efac" },
  { type: "angry", emoji: "😠", label: "Angry", color: "#dc2626" },
];

const Export = () => {
  const [moodEntries, setMoodEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [backupFile, setBackupFile] = useState(null);

  useEffect(() => {
    fetchMoodEntries();
  }, []);

  const fetchMoodEntries = async () => {
    try {
      const response = await axios.get(`${API}/moods`);
      setMoodEntries(response.data);
    } catch (error) {
      console.error("Error fetching mood entries:", error);
      toast.error("Failed to fetch mood entries");
    }
  };

  const handleExport = async (format) => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/moods/export/${format}`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `mood_tracker_export_${format.toUpperCase()}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success(`Successfully exported as ${format.toUpperCase()}! 🎉`);
    } catch (error) {
      console.error("Error exporting data:", error);
      toast.error("Failed to export data");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMood = async (moodId) => {
    try {
      await axios.delete(`${API}/moods/${moodId}`);
      toast.success("Mood entry deleted successfully!");
      fetchMoodEntries();
    } catch (error) {
      console.error("Error deleting mood:", error);
      toast.error("Failed to delete mood entry");
    }
  };

  return (
    <div className="page-transition space-y-6">
      {/* Header */}
      <div data-testid="export-header">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2">
          Export & Manage 💾
        </h1>
        <p className="text-gray-600 text-lg">
          Download your mood data or manage your entries
        </p>
      </div>

      {/* Export Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* CSV Export */}
        <Card className="border-0 shadow-2xl bg-gradient-to-br from-green-100 to-emerald-200 hover:shadow-3xl transition-shadow" data-testid="csv-export-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="w-10 h-10 text-green-700" />
              <div>
                <CardTitle className="text-2xl">Export as CSV</CardTitle>
                <CardDescription className="text-green-800">
                  Excel-compatible format
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 mb-4">
              Download all your mood entries in a CSV file. Perfect for analysis in
              Excel, Google Sheets, or other spreadsheet applications.
            </p>
            <Button
              data-testid="export-csv-button"
              onClick={() => handleExport("csv")}
              disabled={loading || moodEntries.length === 0}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-4 rounded-2xl text-lg shadow-lg"
            >
              <Download className="w-5 h-5 mr-2" />
              {loading ? "Exporting..." : "Download CSV"}
            </Button>
          </CardContent>
        </Card>

        {/* JSON Export */}
        <Card className="border-0 shadow-2xl bg-gradient-to-br from-blue-100 to-indigo-200 hover:shadow-3xl transition-shadow" data-testid="json-export-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <FileJson className="w-10 h-10 text-blue-700" />
              <div>
                <CardTitle className="text-2xl">Export as JSON</CardTitle>
                <CardDescription className="text-blue-800">
                  Developer-friendly format
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 mb-4">
              Download your mood data in JSON format. Ideal for data analysis,
              backups, or importing into other applications.
            </p>
            <Button
              data-testid="export-json-button"
              onClick={() => handleExport("json")}
              disabled={loading || moodEntries.length === 0}
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-4 rounded-2xl text-lg shadow-lg"
            >
              <Download className="w-5 h-5 mr-2" />
              {loading ? "Exporting..." : "Download JSON"}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Mood History */}
      <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm" data-testid="mood-history-card">
        <CardHeader>
          <CardTitle className="text-2xl">All Mood Entries</CardTitle>
          <CardDescription>
            Total entries: <span className="font-bold">{moodEntries.length}</span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          {moodEntries.length === 0 ? (
            <div className="text-center py-12" data-testid="no-moods-message">
              <div className="text-6xl mb-4">📦</div>
              <p className="text-gray-500 text-lg">No mood entries yet!</p>
              <p className="text-gray-400 text-sm mt-2">
                Start tracking your emotions to see them here
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {moodEntries.map((entry) => {
                const moodConfig = ALL_MOODS.find((m) => m.type === entry.mood_type);
                return (
                  <div
                    key={entry.id}
                    data-testid={`mood-entry-${entry.id}`}
                    className="flex items-start gap-4 p-4 rounded-2xl bg-gradient-to-r from-orange-50 to-pink-50 hover:shadow-lg transition-all duration-200 border-2 border-orange-100"
                  >
                    <div className="text-4xl mood-emoji-bounce">{entry.mood_emoji}</div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className="font-bold text-lg"
                          style={{ color: moodConfig?.color }}
                        >
                          {moodConfig?.label || entry.mood_type}
                        </span>
                        <span className="text-sm text-gray-500 font-medium">
                          {format(parseISO(entry.timestamp), "MMM dd, yyyy 'at' hh:mm a")}
                        </span>
                      </div>
                      {entry.note && (
                        <p className="text-gray-600 text-sm bg-white/50 p-2 rounded-lg" data-testid={`mood-entry-note-${entry.id}`}>
                          {entry.note}
                        </p>
                      )}
                    </div>
                    <Button
                      data-testid={`delete-mood-button-${entry.id}`}
                      onClick={() => handleDeleteMood(entry.id)}
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:bg-red-100 rounded-full"
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Backup & Restore Section */}
      <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Cloud className="w-6 h-6" />
            Backup & Restore
          </CardTitle>
          <CardDescription>
            Save your data locally or restore from backup
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Create Backup */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200">
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <Save className="w-5 h-5" />
              Create Backup
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Download a complete backup of all your mood data (JSON format)
            </p>
            <Button
              onClick={async () => {
                try {
                  const response = await axios.get(`${API}/moods/export/json`);
                  const dataStr = JSON.stringify(response.data, null, 2);
                  const dataBlob = new Blob([dataStr], { type: 'application/json' });
                  const url = URL.createObjectURL(dataBlob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `mood-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
                  link.click();
                  URL.revokeObjectURL(url);
                  toast.success("Backup downloaded successfully!");
                } catch (error) {
                  console.error("Error creating backup:", error);
                  toast.error("Failed to create backup");
                }
              }}
              className="w-full bg-gradient-to-r from-green-400 to-emerald-400 hover:from-green-500 hover:to-emerald-500"
            >
              <Download className="w-4 h-4 mr-2" />
              Download Backup
            </Button>
          </div>

          {/* Restore Backup */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200">
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Restore from Backup
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Upload a previously saved backup file to restore your data
            </p>
            <div className="space-y-3">
              <Input
                type="file"
                accept=".json"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    setBackupFile(file);
                  }
                }}
                className="rounded-xl"
              />
              {backupFile && (
                <div className="p-3 bg-white rounded-lg border border-blue-200">
                  <p className="text-sm font-medium text-gray-700">
                    Selected: {backupFile.name}
                  </p>
                </div>
              )}
              <Button
                onClick={async () => {
                  if (!backupFile) {
                    toast.error("Please select a backup file");
                    return;
                  }

                  try {
                    const reader = new FileReader();
                    reader.onload = async (e) => {
                      try {
                        const backupData = JSON.parse(e.target.result);
                        
                        if (!Array.isArray(backupData)) {
                          toast.error("Invalid backup file format");
                          return;
                        }

                        toast.info(`Restoring ${backupData.length} entries...`);
                        toast.success(`Backup file loaded! Found ${backupData.length} entries.`);
                        toast.info("Note: Full restore requires backend API endpoint");
                        
                        setBackupFile(null);
                      } catch (error) {
                        console.error("Error parsing backup:", error);
                        toast.error("Failed to parse backup file");
                      }
                    };
                    reader.readAsText(backupFile);
                  } catch (error) {
                    console.error("Error reading backup:", error);
                    toast.error("Failed to read backup file");
                  }
                }}
                disabled={!backupFile}
                className="w-full bg-gradient-to-r from-blue-400 to-indigo-400 hover:from-blue-500 hover:to-indigo-500"
              >
                <Upload className="w-4 h-4 mr-2" />
                Restore Backup
              </Button>
            </div>
          </div>

          {/* Auto Backup Info */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200">
            <h3 className="font-bold text-lg mb-2">💡 Auto Backup Tips</h3>
            <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
              <li>Create backups regularly to protect your data</li>
              <li>Store backups in cloud storage (Google Drive, iCloud, etc.)</li>
              <li>Backup files are in JSON format and can be opened in any text editor</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Export;

