import { MigrationInterface, QueryRunner } from 'typeorm';

export class SshHostKeyFingerprint1785200000000 implements MigrationInterface {
  name = 'SshHostKeyFingerprint1785200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "ssh_options" ADD COLUMN "hostKeyFingerprint" varchar`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "ssh_options" DROP COLUMN "hostKeyFingerprint"`,
    );
  }
}
