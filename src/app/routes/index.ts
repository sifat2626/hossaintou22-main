import express from "express"
import { userRoutes } from "../modules/User/user.route"
import { AuthRoutes } from "../modules/Auth/auth.routes"
import { UploadRoutes } from "../modules/Upload/upload.route"
import { teacherRoutes } from "../modules/Teacher/teacher.route"
import { SubjectRoutes } from "../modules/Subject/subject.route"
import { TaskRoutes } from "../modules/Task/task.route"
import { BidRoutes } from "../modules/Bid/bid.route"
import { PreviewRoutes } from "../modules/Preview/preview.route"
import { SubmissionRoutes } from "../modules/SubmissionFile/submissionFile.route"
import { AssignmentChatRoomRoutes } from "../modules/AssignmentChatRoom/assignmentChatRoom.route"
import { AssignmentMessageRoutes } from "../modules/AssignmentMessage/assignmentMessage.route"
import { SupportChatRoomRoutes } from "../modules/SupportChatRoom/supportChatRoom.route"
import { TeacherTaskReviewRoutes } from "../modules/TeacherTaskReview/teacherTaskReview.route"
import { supportMessageRoutes } from "../modules/SupportChatMessage/supportChatMessage.route"
import { TestimonialRoutes } from "../modules/Testimonial/testimonial.route"
import { contactUsRoutes } from "../modules/ContactUs/contactUs.route"
import { TipRoutes } from "../modules/Tip/tip.route"
import { paymentRoutes } from "../modules/Payment/payment.route"

const router = express.Router()

const moduleRoutes = [
  {
    path: "/users",
    route: userRoutes,
  },
  {
    path: "/auth",
    route: AuthRoutes,
  },
  {
    path: "/uploads",
    route: UploadRoutes,
  },
  {
    path: "/teachers",
    route: teacherRoutes,
  },
  {
    path: "/subjects",
    route: SubjectRoutes,
  },
  {
    path: "/tasks",
    route: TaskRoutes,
  },
  {
    path: "/bids",
    route: BidRoutes,
  },
  {
    path: "/preview-file",
    route: PreviewRoutes,
  },
  {
    path: "/submission-file",
    route: SubmissionRoutes,
  },
  {
    path: "/assignment-rooms",
    route: AssignmentChatRoomRoutes,
  },
  {
    path: "/assignment-messages",
    route: AssignmentMessageRoutes,
  },
  {
    path: "/support-rooms",
    route: SupportChatRoomRoutes,
  },
  {
    path: "/support-messages",
    route: supportMessageRoutes,
  },
  {
    path: "/teacher-task-reviews",
    route: TeacherTaskReviewRoutes,
  },
  {
    path: "/testimonials",
    route: TestimonialRoutes,
  },
  {
    path: "/contact-us",
    route: contactUsRoutes,
  },
  {
    path: "/tips",
    route: TipRoutes,
  },
  {
    path: "/payments",
    route: paymentRoutes,
  },
]

moduleRoutes.forEach((route) => router.use(route.path, route.route))

export default router
