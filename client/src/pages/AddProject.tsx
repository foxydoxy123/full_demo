import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "wouter";
import { ArrowLeft, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertProjectSchema, type InsertProject } from "@shared/schema";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SECTOR_INFO } from "@/lib/constants";

export default function AddProject() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InsertProject>({
    resolver: zodResolver(insertProjectSchema),
    defaultValues: {
      name: "",
      sector: "",
      description: "",
      location: "",
      investmentAmount: "",
      timeline: 0,
      expectedROI: "",
      imageUrls: [],
    },
  });

  const createProjectMutation = useMutation({
    mutationFn: async (data: InsertProject) => {
      const response = await apiRequest("POST", "/api/projects", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Project submitted successfully. It will be reviewed by our team.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics"] });
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit project. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: InsertProject) => {
    setIsSubmitting(true);
    try {
      await createProjectMutation.mutateAsync(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-pak-cream font-inter">
      <Navbar />
      
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/">
            <Button variant="ghost" className="mb-4" data-testid="button-back-home">
              <ArrowLeft className="mr-2" size={20} />
              Back to Home
            </Button>
          </Link>
          
          <div className="text-center">
            <h1 className="text-4xl font-bold text-pak-green mb-4">Submit Investment Project</h1>
            <p className="text-lg text-gray-600">Add your project to Pakistan's national investment portal</p>
          </div>
        </div>

        {/* Project Form */}
        <Card className="max-w-4xl mx-auto bg-white shadow-lg" data-testid="project-form-card">
          <CardHeader>
            <CardTitle className="text-2xl text-pak-green flex items-center gap-3">
              <Plus className="text-pak-green" size={28} />
              Project Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-gray-700">
                          Project Name
                        </FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="Enter project name"
                            className="focus:ring-2 focus:ring-pak-green focus:border-pak-green"
                            data-testid="input-project-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="sector"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-gray-700">
                          Sector
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="focus:ring-2 focus:ring-pak-green focus:border-pak-green" data-testid="select-sector">
                              <SelectValue placeholder="Select Sector" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.entries(SECTOR_INFO).map(([key, info]) => (
                              <SelectItem key={key} value={key} data-testid={`sector-option-${key}`}>
                                {info.icon} {info.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="investmentAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-gray-700">
                          Investment Amount (PKR)
                        </FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            type="text"
                            placeholder="50000"
                            className="focus:ring-2 focus:ring-pak-green focus:border-pak-green"
                            data-testid="input-investment-amount"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-gray-700">
                          Project Location
                        </FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="City, Province"
                            className="focus:ring-2 focus:ring-pak-green focus:border-pak-green"
                            data-testid="input-project-location"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-gray-700">
                        Project Description
                      </FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field} 
                          rows={4}
                          placeholder="Describe your project in detail..."
                          className="focus:ring-2 focus:ring-pak-green focus:border-pak-green"
                          data-testid="textarea-project-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="timeline"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-gray-700">
                          Timeline (Months)
                        </FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            type="number"
                            placeholder="12"
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            className="focus:ring-2 focus:ring-pak-green focus:border-pak-green"
                            data-testid="input-timeline"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="expectedROI"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-gray-700">
                          Expected ROI (%)
                        </FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            type="text"
                            placeholder="15.5"
                            className="focus:ring-2 focus:ring-pak-green focus:border-pak-green"
                            data-testid="input-expected-roi"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* File Upload Area */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Project Images
                  </label>
                  <div 
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-pak-green transition-colors cursor-pointer" 
                    data-testid="file-upload-area"
                    onClick={() => document.getElementById('file-input')?.click()}
                  >
                    <Upload className="mx-auto text-gray-400 mb-4" size={48} />
                    <p className="text-gray-600">Click to upload or drag and drop images</p>
                    <input 
                      id="file-input"
                      type="file" 
                      multiple 
                      accept="image/*" 
                      className="hidden"
                      onChange={async (e) => {
                        const files = e.target.files;
                        if (files && files.length > 0) {
                          toast({
                            title: "Images Selected",
                            description: `${files.length} image(s) selected for upload`,
                          });
                          // Mock upload - in production, upload to cloud storage
                          const mockUrls = Array.from(files).map((_, index) => 
                            `https://via.placeholder.com/800x600/4CAF50/FFFFFF?text=Project+Image+${index + 1}`
                          );
                          form.setValue('imageUrls', mockUrls);
                        }
                      }}
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t">
                  <Button 
                    type="button" 
                    variant="outline"
                    className="px-8 py-3"
                    onClick={() => form.reset()}
                    disabled={isSubmitting}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    className="px-8 py-3 bg-pak-green hover:bg-pak-green-light text-white"
                    disabled={isSubmitting}
                    data-testid="button-submit-project"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Plus className="mr-2" size={20} />
                        Submit Project
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Info Cards */}
        <div className="grid md:grid-cols-3 gap-8 mt-12">
          <Card className="text-center" data-testid="info-verification">
            <CardContent className="pt-6">
              <div className="w-16 h-16 bg-pak-green rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">✓</span>
              </div>
              <h3 className="font-bold text-pak-green mb-2">Government Verified</h3>
              <p className="text-gray-600 text-sm">All projects go through strict government verification process</p>
            </CardContent>
          </Card>

          <Card className="text-center" data-testid="info-transparent">
            <CardContent className="pt-6">
              <div className="w-16 h-16 bg-pak-green-light rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">🔍</span>
              </div>
              <h3 className="font-bold text-pak-green mb-2">Full Transparency</h3>
              <p className="text-gray-600 text-sm">Complete project details and progress tracking for investors</p>
            </CardContent>
          </Card>

          <Card className="text-center" data-testid="info-support">
            <CardContent className="pt-6">
              <div className="w-16 h-16 bg-pak-green-accent rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">📞</span>
              </div>
              <h3 className="font-bold text-pak-green mb-2">24/7 Support</h3>
              <p className="text-gray-600 text-sm">Dedicated support team to help with your project submission</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Footer />
    </div>
  );
}
