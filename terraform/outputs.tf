output "alb_dns_name" {
  description = "Public DNS name of the Application Load Balancer."
  value       = aws_lb.app.dns_name
}

output "application_url" {
  description = "HTTP endpoint for the application behind the load balancer."
  value       = "http://${aws_lb.app.dns_name}"
}

output "autoscaling_group_name" {
  description = "Name of the Auto Scaling group managing EC2 application instances."
  value       = aws_autoscaling_group.app.name
}

output "launch_template_id" {
  description = "ID of the EC2 launch template used by the Auto Scaling group."
  value       = aws_launch_template.app.id
}

output "public_subnet_ids" {
  description = "IDs of the public subnets hosting the ALB and EC2 instances."
  value       = aws_subnet.public[*].id
}

output "private_subnet_ids" {
  description = "IDs of the private subnets hosting the EC2 instances."
  value       = aws_subnet.private[*].id
}

output "vpc_id" {
  description = "ID of the VPC created for the application stack."
  value       = aws_vpc.main.id
}
