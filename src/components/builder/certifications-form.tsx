"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Trash2, Award, ChevronDown, ChevronUp } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Certification } from "@/types"

interface CertificationsFormProps {
  certifications: Certification[]
  onChange: (certifications: Certification[]) => void
}

const defaultCertification: Certification = {
  name: "",
  issuer: "",
  date: "",
  url: "",
  expiryDate: "",
}

export function CertificationsForm({ certifications, onChange }: CertificationsFormProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(
    certifications.length > 0 ? 0 : null
  )

  const addCertification = () => {
    const updated = [...certifications, { ...defaultCertification }]
    onChange(updated)
    setExpandedIndex(updated.length - 1)
  }

  const removeCertification = (index: number) => {
    const updated = certifications.filter((_, i) => i !== index)
    onChange(updated)
    setExpandedIndex(null)
  }

  const updateCertification = (
    index: number,
    field: keyof Certification,
    value: string
  ) => {
    const updated = certifications.map((cert, i) =>
      i === index ? { ...cert, [field]: value } : cert
    )
    onChange(updated)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{"Certifications"}</h2>
          <p className="text-muted-foreground mt-1">
            {"Add professional certifications and licenses."}
          </p>
        </div>
        <Button onClick={addCertification} size="sm">
          <Plus className="h-4 w-4 mr-1" />
          {"Add Certification"}
        </Button>
      </div>

      <AnimatePresence mode="popLayout">
        {certifications.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Award className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium">{"No certifications added"}</h3>
                <p className="text-sm text-muted-foreground mt-1 mb-4">
                  {"Certifications help validate your expertise and skills."}
                </p>
                <Button onClick={addCertification} variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  {"Add Your First Certification"}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {certifications.map((cert, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Card>
              <button
                type="button"
                className="w-full flex items-center justify-between p-4 text-left"
                onClick={() =>
                  setExpandedIndex(expandedIndex === index ? null : index)
                }
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Award className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium">
                      {cert.name || `Certification ${index + 1}`}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {cert.issuer && `${cert.issuer}`}
                      {cert.date && ` • ${cert.date}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation()
                      removeCertification(index)
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  {expandedIndex === index ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </button>

              <AnimatePresence>
                {expandedIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
                      <div className="space-y-2">
                        <Label>{"Certification Name *"}</Label>
                        <Input
                          placeholder={"AWS Solutions Architect"}
                          value={cert.name}
                          onChange={(e) =>
                            updateCertification(index, "name", e.target.value)
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>{"Issuing Organization *"}</Label>
                        <Input
                          placeholder={"Amazon Web Services"}
                          value={cert.issuer}
                          onChange={(e) =>
                            updateCertification(index, "issuer", e.target.value)
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>{"Date Obtained"}</Label>
                        <Input
                          type="month"
                          value={cert.date}
                          onChange={(e) =>
                            updateCertification(index, "date", e.target.value)
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>{"Expiry Date"}</Label>
                        <Input
                          type="month"
                          value={cert.expiryDate || ""}
                          onChange={(e) =>
                            updateCertification(index, "expiryDate", e.target.value)
                          }
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>{"Credential URL"}</Label>
                        <Input
                          placeholder={"https://aws.amazon.com/verification/..."}
                          value={cert.url || ""}
                          onChange={(e) =>
                            updateCertification(index, "url", e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
