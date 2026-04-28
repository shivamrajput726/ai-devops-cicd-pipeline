variable "aws_region" {
  description = "AWS region for all infrastructure resources."
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Base name for AWS resources."
  type        = string
  default     = "nodejs-devops-app"
}

variable "environment" {
  description = "Deployment environment tag."
  type        = string
  default     = "prod"
}

variable "vpc_cidr" {
  description = "CIDR block for the VPC."
  type        = string
  default     = "10.0.0.0/16"
}

variable "public_subnet_cidrs" {
  description = "Public subnet CIDRs spread across availability zones."
  type        = list(string)
  default     = ["10.0.1.0/24", "10.0.2.0/24"]
}

variable "private_subnet_cidrs" {
  description = "Private subnet CIDRs spread across availability zones for EC2 instances."
  type        = list(string)
  default     = ["10.0.11.0/24", "10.0.12.0/24"]
}

variable "allowed_ingress_cidrs" {
  description = "CIDR ranges allowed to access the load balancer."
  type        = list(string)
  default     = ["0.0.0.0/0"]
}

variable "ssh_ingress_cidrs" {
  description = "Optional CIDR ranges allowed to SSH into instances."
  type        = list(string)
  default     = []
}

variable "key_name" {
  description = "Optional EC2 key pair name for SSH access."
  type        = string
  default     = null
}

variable "instance_type" {
  description = "EC2 instance type for the application servers."
  type        = string
  default     = "t3.micro"
}

variable "acm_certificate_arn" {
  description = "Optional ACM certificate ARN to enable HTTPS on the ALB."
  type        = string
  default     = null
}

variable "desired_capacity" {
  description = "Desired number of EC2 instances in the Auto Scaling group."
  type        = number
  default     = 2
}

variable "min_size" {
  description = "Minimum number of EC2 instances in the Auto Scaling group."
  type        = number
  default     = 2
}

variable "max_size" {
  description = "Maximum number of EC2 instances in the Auto Scaling group."
  type        = number
  default     = 4
}

variable "enable_detailed_monitoring" {
  description = "Enable EC2 detailed monitoring for the launch template."
  type        = bool
  default     = true
}

variable "root_volume_size" {
  description = "Size of the EC2 root volume in GiB."
  type        = number
  default     = 20
}

variable "app_port" {
  description = "Port exposed by the Node.js application container."
  type        = number
  default     = 3000
}

variable "health_check_path" {
  description = "HTTP path used by the ALB target group health check."
  type        = string
  default     = "/health"
}

variable "dockerhub_username" {
  description = "Docker Hub username or organization that owns the application image."
  type        = string
}

variable "image_tag" {
  description = "Docker image tag to deploy to EC2."
  type        = string
  default     = "latest"
}

variable "log_level" {
  description = "Application log level injected into the EC2 runtime."
  type        = string
  default     = "info"
}

variable "common_tags" {
  description = "Additional tags applied to all AWS resources."
  type        = map(string)
  default     = {}
}
