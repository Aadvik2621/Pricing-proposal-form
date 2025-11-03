import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useFormContext } from "@/contexts/FormContext";

const customerSegments = ["Government", "Corporate", "NGO", "Others"];

const BasicInformation = () => {
  const { formData, updateFormData } = useFormContext();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Basic Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="preparedBy">
              Prepared By <span className="text-destructive">*</span>
            </Label>
            <Input
              id="preparedBy"
              value={formData.preparedBy}
              onChange={(e) => updateFormData({ preparedBy: e.target.value })}
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">
              Email <span className="text-destructive">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => updateFormData({ email: e.target.value })}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="customerName">
              Customer Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="customerName"
              value={formData.customerName}
              onChange={(e) => updateFormData({ customerName: e.target.value })}
              placeholder="Enter customer name"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="customerSegment">
              Customer Segment <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.customerSegment}
              onValueChange={(value) => updateFormData({ customerSegment: value })}
            >
              <SelectTrigger id="customerSegment">
                <SelectValue placeholder="Select segment" />
              </SelectTrigger>
              <SelectContent>
                {customerSegments.map((segment) => (
                  <SelectItem key={segment} value={segment}>
                    {segment}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="requirementTypes">
              Requirement Types <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.requirementTypes[0]}
              onValueChange={(value: any) => 
                updateFormData({ requirementTypes: [value] })
              }
            >
              <SelectTrigger id="requirementTypes">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Event">Event</SelectItem>
                <SelectItem value="Medu ERS">Medu ERS</SelectItem>
                <SelectItem value="Medu Clinic">Medu Clinic</SelectItem>
                <SelectItem value="Medu Alert">Medu Alert</SelectItem>
                <SelectItem value="Medu H">Medu H</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="vehicleCondition">
              Vehicle Condition <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.vehicleCondition}
              onValueChange={(value) => updateFormData({ vehicleCondition: value })}
            >
              <SelectTrigger id="vehicleCondition">
                <SelectValue placeholder="Select condition" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="New">New</SelectItem>
                <SelectItem value="Used">Used</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default BasicInformation;
