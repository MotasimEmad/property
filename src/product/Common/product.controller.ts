import { Controller, Post } from '@nestjs/common';
import { ProductService } from './product.service';

@Controller('properties')
export class ProductController {
  constructor(private readonly productService: ProductService) { }

  @Post('generate_reference_number')
  async generateReferenceNumber() {
    return { data: await this.productService.generateReferenceNumber() };
  }

}