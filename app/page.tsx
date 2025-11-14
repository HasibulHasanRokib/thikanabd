"use client";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { MapPin } from "lucide-react";
import { motion } from "motion/react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-3xl text-center mt-12"
      >
        <h1 className="text-4xl font-extrabold tracking-tight">ThikaBD API</h1>
        <p className="text-lg text-gray-600 mt-3">
          Free & open API for Bangladesh administrative data — Divisions,
          Districts, Thanas, Post Offices & Postcodes.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-14 w-full max-w-5xl">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <MapPin className="w-8 h-8 text-gray-700" />
            <CardTitle>Divisions API</CardTitle>
            <CardDescription>
              Get all divisions or a single division&apos;s details.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <code className="bg-gray-200 px-2 py-1 rounded text-sm block mb-2">
              GET /api/divisions
            </code>
            <code className="bg-gray-200 px-2 py-1 rounded text-sm block">
              GET /api/divisions/{`{division}`}
            </code>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <MapPin className="w-8 h-8 text-gray-700" />
            <CardTitle>Districts API</CardTitle>
            <CardDescription>
              Fetch all districts or a single district.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <code className="bg-gray-200 px-2 py-1 rounded text-sm block mb-2">
              GET /api/districts
            </code>
            <code className="bg-gray-200 px-2 py-1 rounded text-sm block">
              GET /api/districts/{`{district}`}
            </code>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <MapPin className="w-8 h-8 text-gray-700" />
            <CardTitle>Thanas API</CardTitle>
            <CardDescription>Access thana/upazila-level info.</CardDescription>
          </CardHeader>
          <CardContent>
            <code className="bg-gray-200 px-2 py-1 rounded text-sm block">
              GET /api/thanas/{`{thana}`}
            </code>
          </CardContent>
        </Card>
      </div>

      <footer className="mt-20 text-gray-500 text-sm">
        Made by Md. Hasibul Hasan Rokib❤️
      </footer>
    </div>
  );
}
